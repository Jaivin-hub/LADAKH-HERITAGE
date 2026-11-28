import { prepareUpload } from './prepareUpload.js';
import { mediaUrl } from './media.js';
import { readApiResponse } from './response.js';
import { ADMIN_API_BASE_URL } from '../config/api.js';
export async function adminRequest(resource, data, signal, method) {
  const response = await fetch(`${ADMIN_API_BASE_URL.replace(/\/$/, '')}/admin/${resource}`, {
    method: method || (data ? 'POST' : 'GET'),
    signal,
    ...(data
      ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {}),
  });
  const body = await readApiResponse(response);
  return body;
}

export async function uploadAdminImages(files, onUploaded) {
  const results = [];
  for (const file of files) {
    const prepared = await prepareUpload(file);
    const data = new FormData();
    data.append('images', prepared);
    const response = await fetch(`${ADMIN_API_BASE_URL.replace(/\/$/, '')}/admin/uploads`, {
      method: 'POST',
      body: data,
    });
    const body = await readApiResponse(response);
    if (!Array.isArray(body.images) || !body.images.length)
      throw new Error('The upload server did not return an image.');
    results.push(...body.images);
    onUploaded?.([...results]);
  }
  return results;
}

export function adminImageUrl(path) {
  return mediaUrl(path, ADMIN_API_BASE_URL);
}
