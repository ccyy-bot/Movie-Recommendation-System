import type { Soundtrack, ScenePlaylist } from '@/types'

const nonExistentTracks: Soundtrack[] = [
  { id: 's1', title: 'Time', artist: 'Hans Zimmer', movieId: '2', scene: '星际穿越 - 巨浪星球追逐', duration: '4:35', coverUrl: '' },
  { id: 's2', title: 'Cornfield Chase', artist: 'Hans Zimmer', movieId: '2', scene: '星际穿越 - 玉米田追逐', duration: '2:06', coverUrl: '' },
  { id: 's3', title: 'No Time for Caution', artist: 'Hans Zimmer', movieId: '2', scene: '星际穿越 - 对接飞船', duration: '4:06', coverUrl: '' },
  { id: 's4', title: 'Dream Is Collapsing', artist: 'Hans Zimmer', movieId: '3', scene: '盗梦空间 - 梦境崩塌', duration: '2:28', coverUrl: '' },
  { id: 's5', title: 'Time', artist: 'Hans Zimmer', movieId: '3', scene: '盗梦空间 - 觉醒时刻', duration: '4:36', coverUrl: '' },
  { id: 's6', title: 'Playing Love', artist: 'Ennio Morricone', movieId: '8', scene: '海上钢琴师 - 一见钟情', duration: '4:30', coverUrl: '' },
  { id: 's7', title: 'The Magic Waltz', artist: 'Ennio Morricone', movieId: '8', scene: '海上钢琴师 - 大厅钢琴滑行', duration: '3:35', coverUrl: '' },
  { id: 's8', title: 'Why So Serious?', artist: 'Hans Zimmer', movieId: '7', scene: '黑暗骑士 - 小丑登场', duration: '9:14', coverUrl: '' },
  { id: 's9', title: 'Tears in Rain', artist: 'Vangelis', movieId: '12', scene: '银翼杀手 - 雨中独白', duration: '3:25', coverUrl: '' },
  { id: 's10', title: 'The Godfather Waltz', artist: 'Nino Rota', movieId: '14', scene: '教父 - 开场婚礼', duration: '3:38', coverUrl: '' },
  { id: 's11', title: 'Feather Theme', artist: 'Alan Silvestri', movieId: '15', scene: '阿甘正传 - 羽毛飘落', duration: '2:33', coverUrl: '' },
  { id: 's12', title: 'The Rain', artist: 'Joe Hisaishi', movieId: '5', scene: '千与千寻 - 雨中的无脸男', duration: '3:52', coverUrl: '' },
]

export const soundtrackTracks: Soundtrack[] = nonExistentTracks

export const scenePlaylists: ScenePlaylist[] = [
  {
    id: 'pl1',
    scene: 'scifi',
    label: '科幻史诗',
    accentColor: '#00D2FF',
    soundtracks: nonExistentTracks.filter(t => ['s1', 's2', 's3', 's4', 's5', 's9'].includes(t.id)),
  },
  {
    id: 'pl2',
    scene: 'emotional',
    label: '温暖治愈',
    accentColor: '#6C5CE7',
    soundtracks: nonExistentTracks.filter(t => ['s6', 's7', 's11', 's12'].includes(t.id)),
  },
  {
    id: 'pl3',
    scene: 'dark',
    label: '暗夜氛围',
    accentColor: '#FF6B6B',
    soundtracks: nonExistentTracks.filter(t => ['s8', 's10'].includes(t.id)),
  },
  {
    id: 'pl4',
    scene: 'rain',
    label: '雨夜思绪',
    accentColor: '#8892B0',
    soundtracks: nonExistentTracks.filter(t => ['s9', 's12', 's11'].includes(t.id)),
  },
]
