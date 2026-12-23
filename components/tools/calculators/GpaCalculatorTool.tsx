'use client';

import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface Course {
  id: string;
  name: string;
  credits: number;
  grade: string;
}

const SCALES: Record<string, Record<string, number>> = {
  '4.0': { A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, 'C-': 1.7, D: 1.0, F: 0.0 },
  '4.3': { 'A+': 4.3, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, D: 1.0, F: 0.0 },
  '5.0': { A: 5.0, 'B+': 4.5, B: 4.0, 'C+': 3.5, C: 3.0, 'D+': 2.5, D: 2.0, F: 0.0 },
};

const INITIAL: Course[] = [
  { id: '1', name: 'Mathematics', credits: 3, grade: 'A' },
  { id: '2', name: 'Computer Science', credits: 4, grade: 'B+' },
  { id: '3', name: 'English Literature', credits: 3, grade: 'A-' },
];

export default function GpaCalculatorTool() {
  const { t } = useApp();
  const [scale, setScale] = useState<'4.0' | '4.3' | '5.0'>('4.0');
  const [courses, setCourses] = useState<Course[]>(INITIAL);

  const gradeTable = SCALES[scale];
  const grades = Object.keys(gradeTable);

  const summary = useMemo(() => {
    let totalCredits = 0;
    let totalPoints = 0;
    for (const c of courses) {
      const cr = Math.max(0, Number(c.credits) || 0);
      const pts = gradeTable[c.grade] ?? 0;
      totalCredits += cr;
      totalPoints += cr * pts;
    }
    return {
      totalCredits,
      gpa: totalCredits > 0 ? totalPoints / totalCredits : 0,
    };
  }, [courses, gradeTable]);

  const updateCourse = (id: string, patch: Partial<Course>) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="gpa-scale" className="text-xs font-medium text-[#CBD5E1]">Grading scale</label>
          <select
            id="gpa-scale"
            value={scale}
            onChange={(e) => {
              const next = e.target.value as '4.0' | '4.3' | '5.0';
              setScale(next);
              const nextGrades = Object.keys(SCALES[next]);
              setCourses((prev) =>
                prev.map((c) => (nextGrades.includes(c.grade) ? c : { ...c, grade: nextGrades[0] }))
              );
            }}
            className="ot-input py-1.5 text-xs"
          >
            <option value="4.0">4.0 Scale (Standard)</option>
            <option value="4.3">4.3 Scale (With A+)</option>
            <option value="5.0">5.0 Scale</option>
          </select>
        </div>

        <div className="text-right tabular-nums">
          <p className="text-[11px] text-[#94A3B8]">Cumulative GPA ({summary.totalCredits} credits)</p>
          <p className="font-mono text-3xl font-bold text-[#38BDF8]">{summary.gpa.toFixed(2)}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {courses.map((course) => (
          <div key={course.id} className="grid grid-cols-1 gap-2.5 rounded-lg border border-white/[0.08] bg-[#12131A] p-3 sm:grid-cols-12 sm:items-center">
            <input
              type="text"
              value={course.name}
              onChange={(e) => updateCourse(course.id, { name: e.target.value })}
              placeholder="Course name"
              aria-label="Course name"
              className="ot-input sm:col-span-6"
            />
            <input
              type="number"
              min="0.5"
              max="20"
              step="0.5"
              value={course.credits}
              onChange={(e) => updateCourse(course.id, { credits: Number(e.target.value) })}
              aria-label="Credits"
              className="ot-input font-mono tabular-nums sm:col-span-2"
            />
            <select
              value={course.grade}
              onChange={(e) => updateCourse(course.id, { grade: e.target.value })}
              aria-label="Grade"
              className="ot-input sm:col-span-3"
            >
              {grades.map((g) => (
                <option key={g} value={g}>
                  {g} ({gradeTable[g].toFixed(1)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setCourses((prev) => prev.filter((c) => c.id !== course.id))}
              aria-label={`Remove ${course.name || 'course'}`}
              className="flex h-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/5 hover:text-rose-400 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() =>
            setCourses((prev) => [...prev, { id: String(Date.now()), name: '', credits: 3, grade: grades[0] }])
          }
          className="ot-btn-primary inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>Add course</span>
        </button>
        <button type="button" onClick={() => setCourses(INITIAL)} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>
    </div>
  );
}
