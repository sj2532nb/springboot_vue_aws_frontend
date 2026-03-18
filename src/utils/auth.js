export const isLogin = () => {
  return !!localStorage.getItem('accessToken')
}

export const getUserId = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  return user?.id
}

export const logout = () => {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('user')
}
