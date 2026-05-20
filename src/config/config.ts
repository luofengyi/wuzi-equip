const baseUrl = import.meta.env.VITE_APP_BASE_API || ''
const uploadUrl = `${baseUrl}/jsp/upload/upload.jsp`
const inquireUrl = 'http://10.30.94.48:8888'

export { baseUrl, uploadUrl, inquireUrl }
