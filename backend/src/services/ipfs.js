/**
 * IPFS Service
 * Upload and download files/models to/from IPFS.
 */

const IPFS_API_URL = process.env.IPFS_API_URL || "http://localhost:5001";
const IPFS_GATEWAY_URL = process.env.IPFS_GATEWAY_URL || "http://localhost:8080";

/**
 * Upload a file buffer to IPFS
 * @param {Buffer} fileBuffer - File data
 * @param {string} fileName - File name
 * @returns {Promise<{cid: string, url: string}>}
 */
async function uploadToIPFS(fileBuffer, fileName) {
    const formData = new FormData();
    const blob = new Blob([fileBuffer]);
    formData.append("file", blob, fileName);

    const response = await fetch(`${IPFS_API_URL}/api/v0/add`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`IPFS upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        cid: data.Hash,
        url: `${IPFS_GATEWAY_URL}/ipfs/${data.Hash}`,
    };
}

/**
 * Download a file from IPFS by CID
 * @param {string} cid - IPFS content identifier
 * @returns {Promise<Buffer>}
 */
async function downloadFromIPFS(cid) {
    const response = await fetch(`${IPFS_GATEWAY_URL}/ipfs/${cid}`);

    if (!response.ok) {
        throw new Error(`IPFS download failed: ${response.statusText}`);
    }

    return Buffer.from(await response.arrayBuffer());
}

/**
 * Upload JSON data to IPFS
 * @param {object} data - JSON-serializable data
 * @returns {Promise<{cid: string, url: string}>}
 */
async function uploadJSON(data) {
    const buffer = Buffer.from(JSON.stringify(data));
    return uploadToIPFS(buffer, "data.json");
}

module.exports = { uploadToIPFS, downloadFromIPFS, uploadJSON };
