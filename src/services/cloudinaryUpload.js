/**
 * Cloudinary Direct Browser Upload
 *
 * Uploads files directly from the browser to Cloudinary,
 * bypassing the backend entirely. This avoids Vercel's 4.5 MB
 * serverless function payload limit.
 *
 * Requires an **unsigned upload preset** named in NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.
 *
 * Setup (one-time in Cloudinary Dashboard):
 *   Settings → Upload → Upload presets → Add upload preset
 *   - Signing Mode: Unsigned
 *   - Folder: sohojogi
 *   - Allowed formats: jpg, jpeg, png, webp, pdf
 */

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dghrqcd0p";
const UPLOAD_PRESET =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "sohojogi_uploads";
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB

/**
 * Upload a single file to Cloudinary from the browser.
 *
 * @param {File}     file        – browser File object
 * @param {string}   folder      – Cloudinary folder, e.g. "sohojogi/nid"
 * @param {Function} [onProgress] – optional (percent: 0–100)
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export async function uploadToCloudinary(
    file,
    folder = "sohojogi/temp",
    onProgress = null,
) {
    if (file.size > MAX_FILE_SIZE) {
        throw new Error(
            `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum allowed size is 3MB.`,
        );
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", UPLOAD_PRESET);
    fd.append("folder", folder);

    // XHR path for progress tracking
    if (onProgress) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("POST", UPLOAD_URL);

            xhr.upload.addEventListener("progress", (e) => {
                if (e.lengthComputable) {
                    onProgress(Math.round((e.loaded / e.total) * 100));
                }
            });

            xhr.addEventListener("load", () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const data = JSON.parse(xhr.responseText);
                    resolve({url: data.secure_url, publicId: data.public_id});
                } else {
                    let msg = `Upload failed (${xhr.status})`;
                    try {
                        const err = JSON.parse(xhr.responseText);
                        msg = err?.error?.message || msg;
                    } catch {
                        /* ignore */
                    }
                    reject(new Error(msg));
                }
            });

            xhr.addEventListener("error", () =>
                reject(new Error("Network error during upload")),
            );
            xhr.send(fd);
        });
    }

    // Simple fetch path (no progress)
    const res = await fetch(UPLOAD_URL, {method: "POST", body: fd});
    if (!res.ok) {
        let msg = `Upload failed (${res.status})`;
        try {
            const err = await res.json();
            msg = err?.error?.message || msg;
        } catch {
            /* ignore */
        }
        throw new Error(msg);
    }

    const data = await res.json();
    return {url: data.secure_url, publicId: data.public_id};
}

/**
 * Upload several files sequentially with per-file progress.
 *
 * @param {{ file: File, folder: string }[]} items
 * @param {Function} [onProgress] – (index, percent)
 * @returns {Promise<Array<{ url: string, publicId: string }>>}
 */
export async function uploadMultiple(items, onProgress = null) {
    const results = [];
    for (let i = 0; i < items.length; i++) {
        const {file, folder} = items[i];
        const result = await uploadToCloudinary(
            file,
            folder,
            onProgress ? (pct) => onProgress(i, pct) : null,
        );
        results.push(result);
    }
    return results;
}
