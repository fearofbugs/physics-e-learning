import type { Lesson, Topic, TopicReview } from '../types'
import { topic1Lessons, topic1Review } from './physics/topic1-mechanics'
import { topic2Lessons, topic2Review } from './physics/topic2-light'
import { topic3Lessons, topic3Review } from './physics/topic3-electricity'
import { topic4Lessons, topic4Review } from './physics/topic4-electromagnetism'
import { topic5Lessons, topic5Review } from './physics/topic5-energy'

export const subjects = [
  { id: 'physics' as const, label: 'Vật lí', active: true, note: '14 bài · Chân trời sáng tạo' },
  { id: 'chemistry' as const, label: 'Hóa học', active: false, note: 'Sắp mở rộng' },
  { id: 'biology' as const, label: 'Sinh học', active: false, note: 'Sắp mở rộng' },
]

export const topics: Topic[] = [
  { no: 1, subject: 'physics', title: 'Năng lượng cơ học', color: '#e1ede6' },
  { no: 2, subject: 'physics', title: 'Ánh sáng', color: '#e8efc9' },
  { no: 3, subject: 'physics', title: 'Điện', color: '#ddeaf2' },
  { no: 4, subject: 'physics', title: 'Điện từ', color: '#e7def0' },
  { no: 5, subject: 'physics', title: 'Năng lượng với cuộc sống', color: '#f3e5c8' },
]

export const lessons: Lesson[] = [
  ...topic1Lessons,
  ...topic2Lessons,
  ...topic3Lessons,
  ...topic4Lessons,
  ...topic5Lessons,
]

export const topicReviews: TopicReview[] = [
  topic1Review,
  topic2Review,
  topic3Review,
  topic4Review,
  topic5Review,
]
