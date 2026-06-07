export const SPREADSHEET_ID = process.env.NEXT_PUBLIC_MASTER_SPREADSHEET_ID;

export async function createMasterSheet(token: string) {
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: 'Wiscode OS Master Database',
      },
      sheets: [
        { properties: { title: 'Clients' } },
        { properties: { title: 'Finances' } },
        { properties: { title: 'Flyer Pipeline' } },
        { properties: { title: 'Identity Pipeline' } },
        { properties: { title: 'Notes' } }
      ]
    }),
  });
  return response.json();
}

export async function appendRow(token: string, spreadsheetId: string, range: string, values: any[][]) {
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values
    }),
  });
  return response.json();
}

export async function readRows(token: string, spreadsheetId: string, range: string) {
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.json();
}
