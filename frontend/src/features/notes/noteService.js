import api from '../../services/api';

export const noteService = {
  async getNotes() {
    const response = await api.get('/api/v1/notes/');
    return response.data;
  },

  async getNoteById(id) {
    const response = await api.get(`/api/v1/notes/${id}`);
    return response.data;
  },

  async createNote(title, content) {
    const response = await api.post('/api/v1/notes/', { title, content });
    return response.data;
  },

  async updateNote(id, title, content) {
    const response = await api.put(`/api/v1/notes/${id}`, { title, content });
    return response.data;
  },

  async deleteNote(id) {
    const response = await api.delete(`/api/v1/notes/${id}`);
    return response.data;
  },
};
