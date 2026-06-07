export async function uploadBase64ImageToDrive(token: string, fileData: string, fileName: string) {
  const boundary = 'foo_bar_baz';
  const delimiter = `\r\n--${boundary}\r\n`;
  const close_delim = `\r\n--${boundary}--`;

  // We expect fileData to be a data URL like "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  const match = fileData.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) throw new Error("Invalid base64 data");

  const contentType = match[1];
  const base64Data = match[2];

  const metadata = {
    name: fileName,
    mimeType: contentType
  };

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${contentType}\r\n` +
    'Content-Transfer-Encoding: base64\r\n\r\n' +
    base64Data +
    close_delim;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });
  
  const file = await response.json();
  
  // Optionally update permissions to make it readable if needed
  await setFilePublic(token, file.id);
  
  return file;
}

export async function setFilePublic(token: string, fileId: string) {
  await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      role: 'reader',
      type: 'anyone',
    }),
  });
}
