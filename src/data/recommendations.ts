import type { Recommendation } from '@/types'
import { movies } from './movies'

export const recommendations: Recommendation[] = [
  {
    movie: movies[0],
    reason: '科幻迷必看的太空史诗，诺兰的视觉奇观与汉斯·季默的配乐完美融合',
    reasonType: 'tag_match',
    score: 0.95,
  },
  {
    movie: movies[1],
    reason: 'IMDb和豆瓣双料第一，关于希望与自由的终极思考',
    reasonType: 'trending',
    score: 0.97,
  },
  {
    movie: movies[2],
    reason: '如果你喜欢烧脑悬疑和精妙的多层叙事',
    reasonType: 'collaborative',
    score: 0.93,
  },
  {
    movie: movies[3],
    reason: '颠覆认知的结局，大卫·芬奇的视觉暴力美学',
    reasonType: 'tag_match',
    score: 0.90,
  },
  {
    movie: movies[4],
    reason: '宫崎骏的奇幻世界，成年人也能找回童心',
    reasonType: 'social',
    score: 0.92,
  },
  {
    movie: movies[5],
    reason: '大叔与萝莉的温暖羁绊，让·雷诺和娜塔莉的经典演绎',
    reasonType: 'collaborative',
    score: 0.94,
  },
  {
    movie: movies[6],
    reason: '超级英雄电影的巅峰，希斯·莱杰的小丑无人能及',
    reasonType: 'trending',
    score: 0.91,
  },
  {
    movie: movies[7],
    reason: '配乐控的极致享受，海上钢琴师的传奇一生',
    reasonType: 'social',
    score: 0.88,
  },
  {
    movie: movies[8],
    reason: '如果你喜欢关于自由意志与真实的哲学探讨',
    reasonType: 'tag_match',
    score: 0.89,
  },
  {
    movie: movies[9],
    reason: '震撼心灵的历史巨作，黑白画面中那抹红色的记忆',
    reasonType: 'trending',
    score: 0.87,
  },
  {
    movie: movies[10],
    reason: '奥斯卡最佳影片，阶级差异的黑色幽默',
    reasonType: 'collaborative',
    score: 0.86,
  },
  {
    movie: movies[11],
    reason: '赛博朋克美学的极致呈现，思考何为真实',
    reasonType: 'tag_match',
    score: 0.75,
  },
  {
    movie: movies[12],
    reason: '迪士尼最棒的现代寓言，关于偏见与梦想',
    reasonType: 'social',
    score: 0.85,
  },
  {
    movie: movies[13],
    reason: '黑帮电影的圣经，教父的威严与家族的宿命',
    reasonType: 'trending',
    score: 0.96,
  },
  {
    movie: movies[14],
    reason: '人生就像一盒巧克力，你永远不知道下一颗是什么味道',
    reasonType: 'social',
    score: 0.95,
  },
  {
    movie: movies[15],
    reason: '43次反转的西班牙悬疑神作，猜不到结局',
    reasonType: 'tag_match',
    score: 0.82,
  },
]

export const featuredRecommendations: Recommendation[] = [
  recommendations[0],
  recommendations[3],
  recommendations[6],
  recommendations[10],
]
