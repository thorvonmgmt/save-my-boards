export type BoardClass = '12' | '10';

export type Stream = 'Science' | 'Commerce' | 'Humanities' | 'Core';

export interface MarksUnit {
  name: string;
  marks: number;
}

export interface PracticalComponent {
  item: string;
  marks: number;
}

export interface SyllabusChapter {
  id: string;
  title: string;
}

export interface SyllabusUnit {
  id: string;
  unit: string;
  marks: number;
  chapters: SyllabusChapter[];
}

export interface PracticalCheckItem {
  id: string;
  label: string;
}

export interface SubjectData {
  id: string;
  classLevel: BoardClass;
  name: string;
  code: string;
  stream?: Stream;
  examDate: string;
  examDateDisplay: string;
  examDay: string;
  examTime: string;
  practicalWindow: string;
  theoryMarks: number;
  practicalMarks: number;
  practicalLabel: string;
  passingRule: string;
  marksDistribution: MarksUnit[];
  practicalBreakdown: PracticalComponent[];
  practicalChecklist: PracticalCheckItem[];
  syllabus: SyllabusUnit[];
}
