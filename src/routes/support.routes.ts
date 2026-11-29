import { Router, type RequestHandler } from "express";
import multer from "multer";
import cloudinary from "../utils/support/cloudinary.js";
import { SupportSubmission } from "../db/schema/SupportSubmission.js";
import { isDisposableEmail } from "../utils/support/disposableEmail.js";

export const supportRouter = Router();

const SUPPORT_TYPES = ["bug", "feature", "feedback"] as const;

const MAX_ATTACHMENTS = Number(process.env.MAX_ATTACHMENTS ?? 4);
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE ?? 4 * 1024 * 1024);
const MAX_TEXT_FIELDS = 4;
const MAX_FIELD_SIZE = 16 * 1024;
const ACCEPTED_IMAGE_TYPES = process.env.ACCEPTED_IMAGE_TYPES?.split(',').map(type => type.trim()) ?? ['image/png', 'image/jpeg'];
const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER ?? 'RepoPRobe';

if (!Number.isSafeInteger(MAX_ATTACHMENTS) || MAX_ATTACHMENTS < 0) {
    throw new Error("MAX_ATTACHMENTS must be a non-negative integer.");
}

if (!ACCEPTED_IMAGE_TYPES || ACCEPTED_IMAGE_TYPES.length === 0) {
    throw new Error("ACCEPTED_IMAGE_TYPES is not defined in environment variables.");
}

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: MAX_FILE_SIZE,
        fields: MAX_TEXT_FIELDS,
        parts: MAX_TEXT_FIELDS + MAX_ATTACHMENTS,
        fieldSize: MAX_FIELD_SIZE,
    },
    fileFilter: (req, file, cb) => {
        if (ACCEPTED_IMAGE_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    },
});

const parseAttachments = upload.array('attachments', MAX_ATTACHMENTS);
const handleAttachmentUpload: RequestHandler = (req, res, next) => {
    parseAttachments(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (
            error instanceof multer.MulterError ||
            (error instanceof Error && error.message === "Only image files are allowed")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return next(error);
    });
};

supportRouter.post('/support/submissions', handleAttachmentUpload, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const { title, type, email, description } = req.body;
        const attachments = req.files as Express.Multer.File[];
        if (
            typeof email !== "string" || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            || typeof type !== "string" || !SUPPORT_TYPES.includes(type as any)
            || typeof title !== "string" || title.trim().length < 3 || title.trim().length > 120
            || typeof description !== "string" || description.trim().length < 10 || description.trim().length > 5000
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid email, type, title (3-120 characters), and description (10-5000 characters).",
            });
        }

        const normalizedEmail = email.trim();
        if (isDisposableEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please use a non-disposable email address.",
            });
        }

        let uploadedImages: any[] = [];
        if (attachments && attachments.length > 0) {
            if (attachments.length > MAX_ATTACHMENTS) {
                return res.status(400).json({
                    success: false,
                    message: `You can only attach up to ${MAX_ATTACHMENTS} files.`,
                });
            }
            uploadedImages = await Promise.all(
                attachments.map((file: Express.Multer.File) => {
                    return new Promise((resolve, reject) => {
                        cloudinary.uploader.upload_stream(
                            {
                                folder: CLOUDINARY_FOLDER,
                                resource_type: "image",
                                type: "authenticated",
                            },
                            (error, result) => {
                                if (error) return reject(error);
                                if (!result) return reject(new Error("Upload failed"));

                                resolve({
                                    publicId: result.public_id,
                                });
                            }
                        ).end(file.buffer);
                    });
                })
            );
        }

        const submission = await SupportSubmission.create({
            referenceId: req.user.userId,
            email: normalizedEmail,
            type: type as any,
            title: title,
            description: description,
            attachments: uploadedImages,
        });

        return res.status(200).json({
            success: true,
            message: "Support submission received successfully.",
            submissionId: submission._id,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "An error occurred while processing your request.",
        });
    }
});