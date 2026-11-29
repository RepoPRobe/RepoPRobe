import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const exactDomains = new Set<string>(require("disposable-email-domains") as string[]);
const wildcardDomains = require("disposable-email-domains/wildcard.json") as string[];

export function isDisposableEmail(email: string): boolean {
    const atIndex = email.lastIndexOf("@");
    if (atIndex < 1 || atIndex === email.length - 1) return false;

    const domain = email.slice(atIndex + 1).trim().toLowerCase().replace(/\.$/, "");
    return exactDomains.has(domain)
        || wildcardDomains.some(knownDomain =>
            domain === knownDomain || domain.endsWith(`.${knownDomain}`),
        );
}
