import test from 'node:test';
import assert from 'node:assert/strict';
import {MUSIC_COURSE,COURSE_GROUPS} from '../js/learning/musicCourse.js';

test('offline textbook has ordered unique lessons, valid categories and bilingual exercises',()=>{
 assert.ok(MUSIC_COURSE.length>=25);const ids=new Set(),groups=new Set(COURSE_GROUPS.map(([id])=>id));
 for(const lesson of MUSIC_COURSE){assert.ok(!ids.has(lesson.id));ids.add(lesson.id);assert.ok(groups.has(lesson.group));
  for(const lang of ['ru','en']){assert.ok(lesson.title[lang].length>4);assert.ok(lesson.body[lang].length>400);assert.ok(lesson.exercise[lang].length>20);assert.ok(lesson.answer[lang].length>20);assert.doesNotMatch(lesson.body[lang],/<(?:script|iframe|audio|video)\b|https?:\/\//i);}
 }
 for(const id of groups)assert.ok(MUSIC_COURSE.some(l=>l.group===id));
});
test('course covers reading, rhythm, harmony, composition, ear training and MIDI limits',()=>{
 const ids=new Set(MUSIC_COURSE.map(l=>l.id));for(const id of ['notation','reading','durations','meter','groove','intervals','major-minor','modes','triads','voicing','sevenths','functions','chromatic','melody','nonchord','bass-drums','texture','form','ear','midi-audio','practice','reference'])assert.ok(ids.has(id));
 assert.match(MUSIC_COURSE.find(l=>l.id==='midi-audio').body.en,/cannot guarantee/);
 assert.match(MUSIC_COURSE.find(l=>l.id==='names').body.en,/MIDI 60/);
});
