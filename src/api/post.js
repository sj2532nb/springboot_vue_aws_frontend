import axios from '@/api/axios'

// 글 작성
export const createPost = (data) => {
  return axios.post('/posts', data)
}

// 글 수정
export const updatePost = (id, data) => {
  return axios.put(`/posts/${id}`, data)
}

// 글 삭제
export const deletePost = (id) => {
  return axios.delete(`/posts/${id}`)
}

// 글 상세
export const getPost = (id) => {
  return axios.get(`/posts/${id}`)
}

// 추천
export const likePost = (id) => {
  return axios.post(`/posts/${id}/like`)
}

// 추천 취소
export const unlikePost = (id) => {
  return axios.delete(`/posts/${id}/like`)
}
