import type { ReactNode } from "react";

export interface ConceptItem {
  name: string;
  desc: string;
  icon: string;
}

export interface CaseStudy {
  company: string;
  logo: string;
  challenge: string;
  approach: string[];
  outcome: string;
}

export interface Topic {
  id: string;
  title: string;
  subtitle: string;
  realWorld: string;
  explanation: string;
  analogy: string;
  concepts: ConceptItem[];
  caseStudy?: CaseStudy;
}

export interface ConceptSection {
  id: string;
  emoji: string;
  label: string;
  color: string;
  bg: string;
  border: string;
  topics: Topic[];
}

export interface SystemComponent {
  name: string;
  type: string;
  x: number;
  y: number;
}

export interface DeepDiveItem {
  title: string;
  detail: string;
}

export interface InterviewItem {
  q: string;
  a: string;
}

export interface SystemDesign {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  bg: string;
  border: string;
  tag: string;
  scale: string;
  requirements: {
    functional: string[];
    nonFunctional: string[];
  };
  estimation: string[];
  components: SystemComponent[];
  deepDive: DeepDiveItem[];
  interview: InterviewItem[];
}

export interface AdvancedConcept {
  name: string;
  desc: string;
  icon: string;
  detail?: string;
}

export interface AdvancedTopic {
  id: string;
  title: string;
  subtitle: string;
  realWorld: string;
  difficulty?: string;
  explanation: string;
  analogy: string;
  concepts: AdvancedConcept[];
  deepDive: DeepDiveItem[];
  interview: InterviewItem[];
}

export interface AdvancedSection {
  id: string;
  emoji: string;
  label: string;
  color: string;
  bg: string;
  border: string;
  tag: string;
  topics: AdvancedTopic[];
}

export interface TypeStyle {
  fill: string;
  stroke: string;
  text: string;
}

export interface Mode {
  id: string;
  icon: string;
  label: string;
  shortLabel: string;
  count: number;
}
export interface BadgeProps { children: ReactNode; color: string; size?: "sm" | "md"; }