// utils/Checksum.js
// ------------------------------------------------------------
// Placeholder for a SHA‑256 checksum helper used by the SaveSystem.
// In Phase 3 we will replace this stub with a real implementation
// that computes a hash of the saved game data and stores it alongside
// the JSON payload to detect tampering.
// ------------------------------------------------------------

/**
 * Compute a SHA‑256 checksum of a string and return it as a hex string.
 * Uses the Web Crypto API (SubtleCrypto) which is available in modern browsers.
 *
 * @param {string} data - The input string to hash.
 * @returns {Promise<string>} - Hex representation of the SHA‑256 hash.
 */
export async function computeChecksum(data) {
    // Convert the string to a Uint8Array
    const encoder = new TextEncoder();
    const bytes = encoder.encode(data);

    // Compute the digest (returns an ArrayBuffer)
    const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);

    // Convert the buffer to a hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}
