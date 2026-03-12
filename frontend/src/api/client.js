import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const fetchWeeks       = ()           => api.get('/weeks').then(r => r.data)
export const fetchOverview    = (week, v)    => api.get('/overview',     { params: { week, vendor: v } }).then(r => r.data)
export const fetchHomepage    = (week)       => api.get('/homepage',     { params: { week } }).then(r => r.data)
export const fetchPlacements  = (week, p)    => api.get('/placements',   { params: { week, placement: p } }).then(r => r.data)
export const fetchChannelPerf = (week)       => api.get('/channel-perf', { params: { week } }).then(r => r.data)
export const fetchSqlQuery    = ()           => api.get('/sql-query').then(r => r.data)

export const uploadVisibility = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/upload/visibility', fd).then(r => r.data)
}

export const uploadPerf = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/upload/perf', fd).then(r => r.data)
}
