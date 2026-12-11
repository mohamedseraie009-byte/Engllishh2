import type { LevelCurriculum, LevelId } from '../src/types/curriculum';

import ap3 from './primary/3ap.json';
import ap4 from './primary/4ap.json';
import ap5 from './primary/5ap.json';
import am1 from './middle/1am.json';
import am2 from './middle/2am.json';
import am3 from './middle/3am.json';
import am4 from './middle/4am.json';
import as1 from './secondary/1as.json';
import as2 from './secondary/2as.json';
import as3 from './secondary/3as.json';
import pro from './professional/pro.json';

export const CURRICULUM_BY_LEVEL: Record<LevelId, LevelCurriculum> = {
  '3ap': ap3 as LevelCurriculum,
  '4ap': ap4 as LevelCurriculum,
  '5ap': ap5 as LevelCurriculum,
  '1am': am1 as LevelCurriculum,
  '2am': am2 as LevelCurriculum,
  '3am': am3 as LevelCurriculum,
  '4am': am4 as LevelCurriculum,
  '1as': as1 as LevelCurriculum,
  '2as': as2 as LevelCurriculum,
  '3as': as3 as LevelCurriculum,
  pro: pro as LevelCurriculum,
};

export function getCurriculumForLevel(levelId: LevelId): LevelCurriculum {
  return CURRICULUM_BY_LEVEL[levelId] ?? CURRICULUM_BY_LEVEL['3ap'];
}
