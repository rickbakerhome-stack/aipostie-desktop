export async function loadMyCode() {
  return await window.api.getSetting('myCode')
}

export async function saveMyCode(code) {
  return await window.api.setSetting('myCode', code)
}
