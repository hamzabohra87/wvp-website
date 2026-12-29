/**
 * IMAGE REGISTRY: every photo slot on the site is defined here, and only here.
 *
 * To swap a photo: drop the new file into src/assets/images/ and change the import
 * for that slot. Update the alt text so it describes the new photo. See IMAGES.md.
 *
 * Content files (src/content/**) refer to slots by their key, e.g. "homeHero".
 * Banner slots (*Hero) sit beside page titles. They have descriptive alt text (helps image search and AI tools).
 */
import type { ImageMetadata } from 'astro';

import teamBohraStaff from '../assets/images/team-bohra-staff.jpg';
import operatoryPerioview from '../assets/images/operatory-perioview.jpg';
import assistantEndoscope from '../assets/images/assistant-endoscope.jpg';
import officeOperatory from '../assets/images/office-operatory.jpg';
import drBohra from '../assets/images/dr-aziz-bohra.jpg';
import drChen from '../assets/images/dr-clark-chen.jpg';
import implantModel from '../assets/images/implant-model.jpg';
import toothModelTray from '../assets/images/tooth-model-tray.jpg';
import perioviewExplorerCloseup from '../assets/images/perioview-explorer-closeup.jpg';
import xrayConsult from '../assets/images/xray-consult.jpg';
import gumExam from '../assets/images/gum-exam.jpg';
import scalingTreatment from '../assets/images/scaling-treatment.jpg';
import allOnFourModel from '../assets/images/all-on-four-model.jpg';
import healthyGums from '../assets/images/healthy-gums.jpg';
import teachingPittPeriodontics from '../assets/images/teaching-pitt-periodontics.jpg';
import teachingPittResidents from '../assets/images/teaching-pitt-residents.jpg';
import teachingLecture from '../assets/images/teaching-lecture.jpg';
import teachingResidentsPerioview from '../assets/images/teaching-residents-perioview.jpg';
import teachingEndoscopyLecture from '../assets/images/teaching-endoscopy-lecture.jpg';
import teachingHandsOn from '../assets/images/teaching-hands-on-training.jpg';
import placeholder from '../assets/images/placeholder.jpg';

export type ImageSlot = {
  src: ImageMetadata;
  alt: string;
  /** true while the slot still shows a neutral placeholder rather than a real photo */
  placeholder?: boolean;
  /** CSS object-position, e.g. '30% center' */
  position?: string;
};

export const images = {
  // ---- Home
  homeHero: { src: teamBohraStaff, alt: 'Dr. Aziz Bohra with the West Valley Periodontics clinical team beside the PerioView endoscope', position: '30% 35%' },
  homeIntro: { src: assistantEndoscope, alt: 'A West Valley Periodontics team member treating a patient while watching the PerioView endoscope monitor' },
  homeTechnology: { src: operatoryPerioview, alt: 'A West Valley Periodontics treatment room with the PerioView dental endoscope beside the chair' },

  // ---- Inner page banners
  aboutHero: { src: officeOperatory, alt: 'A treatment room at West Valley Periodontics', position: '60% center' },
  teamHero: { src: teamBohraStaff, alt: 'Dr. Aziz Bohra with the West Valley Periodontics team', position: '35% 30%' },
  servicesHero: { src: toothModelTray, alt: 'A tooth model on the tray of a dental treatment unit at West Valley Periodontics', position: '70% center' },
  patientHero: { src: xrayConsult, alt: 'A periodontist reviewing a dental X-ray with a patient', position: '70% center' },
  insuranceHero: { src: officeOperatory, alt: 'A treatment room at West Valley Periodontics', position: '40% center' },
  schedulingHero: { src: operatoryPerioview, alt: 'A West Valley Periodontics treatment room with the PerioView dental endoscope', position: '60% center' },
  contactHero: { src: assistantEndoscope, alt: 'A West Valley Periodontics team member treating a patient', position: '50% center' },
  gumDiseaseHero: { src: gumExam, alt: 'A periodontist examining a patient’s gums at West Valley Periodontics in Surprise, AZ', position: '35% center' },
  scalingHero: { src: scalingTreatment, alt: 'A patient receiving a deep cleaning (scaling and root planing) below the gumline', position: '50% 40%' },
  laserHero: { src: assistantEndoscope, alt: 'Gum treatment at West Valley Periodontics, guided by a magnified view on the monitor', position: '45% center' },
  painlessHero: { src: teamBohraStaff, alt: 'Dr. Aziz Bohra and the West Valley Periodontics clinical team', position: '30% 30%' },
  perioviewHero: { src: operatoryPerioview, alt: 'The PerioView dental endoscope in a West Valley Periodontics treatment room', position: '50% center' },
  implantsHero: { src: implantModel, alt: 'A clinician holding a dental model with an implant-supported crown', position: '40% center' },
  allOnFourHero: { src: allOnFourModel, alt: 'A model of a full-arch, implant-supported set of teeth', position: '50% center' },
  graftingHero: { src: healthyGums, alt: 'A close-up of a healthy gumline and smile', position: '50% 40%' },
  extractionHero: { src: gumExam, alt: 'A periodontist examining a patient’s teeth and gums before treatment', position: '35% center' },
  ridgeHero: { src: implantModel, alt: 'A clinician holding a dental model with an implant-supported crown', position: '40% center' },
  sinusHero: { src: xrayConsult, alt: 'A periodontist reviewing a dental X-ray with a patient to plan treatment', position: '70% center' },
  nightGuardHero: { src: toothModelTray, alt: 'A tooth model on the tray of a dental treatment unit at West Valley Periodontics', position: '70% center' },
  maintenanceHero: { src: scalingTreatment, alt: 'A patient receiving a periodontal maintenance cleaning', position: '50% 40%' },

  // ---- Symptom, location and guide page banners
  bleedingGumsHero: { src: gumExam, alt: 'A periodontist checking a patient’s gums for bleeding at West Valley Periodontics', position: '35% center' },
  recedingGumsHero: { src: healthyGums, alt: 'A close-up of a smile showing the gumline', position: '50% 40%' },
  looseTeethHero: { src: xrayConsult, alt: 'A periodontist reviewing a dental X-ray with a patient to check the bone around the teeth', position: '70% center' },
  badBreathHero: { src: toothModelTray, alt: 'A tooth model on the tray of a dental treatment unit', position: '70% center' },
  gumPainHero: { src: scalingTreatment, alt: 'A patient receiving gentle gum treatment', position: '50% 40%' },
  periodontistHero: { src: assistantEndoscope, alt: 'A West Valley Periodontics team member treating a patient with the PerioView endoscope', position: '50% center' },
  referringHero: { src: xrayConsult, alt: 'A periodontist reviewing X-rays', position: '60% center' },
  surpriseHero: { src: teamBohraStaff, alt: 'Dr. Aziz Bohra with the West Valley Periodontics team', position: '30% 30%' },
  avondaleHero: { src: officeOperatory, alt: 'A treatment room at West Valley Periodontics', position: '50% center' },

  // ---- Content photos
  aboutGroup: { src: placeholder, alt: 'Placeholder for a group photo of Dr. Bohra and Dr. Chen', placeholder: true },
  aboutOffice: { src: officeOperatory, alt: 'A bright, modern treatment room at West Valley Periodontics' },
  gumExam: { src: gumExam, alt: 'A periodontist examining a patient’s gums with a dental mirror and probe' },
  scalingTreatment: { src: scalingTreatment, alt: 'A patient receiving a deep cleaning below the gumline' },
  laserTreatment: { src: assistantEndoscope, alt: 'Gum treatment in progress, guided by a magnified view on the monitor' },
  painlessCare: { src: teamBohraStaff, alt: 'Dr. Aziz Bohra and his clinical team', position: '25% 30%' },
  perioviewRoom: { src: operatoryPerioview, alt: 'The PerioView dental endoscope in a West Valley Periodontics treatment room' },
  implantModel: { src: implantModel, alt: 'A clinician holding a dental model with an implant-supported crown' },
  allOnFourModel: { src: allOnFourModel, alt: 'A model of a full-arch, implant-supported set of teeth' },
  healthyGums: { src: healthyGums, alt: 'A close-up of healthy pink gums and a bright smile' },
  xrayConsult: { src: xrayConsult, alt: 'A periodontist reviewing a dental X-ray with a patient' },
  // ---- Dr. Bohra teaching and lecturing (his profile page)
  teachPittPeriodontics: { src: teachingPittPeriodontics, alt: 'Dr. Aziz Bohra with periodontics faculty and residents in front of the University of Pittsburgh periodontics department sign', position: 'center 55%' },
  teachPittResidents: { src: teachingPittResidents, alt: 'Dr. Aziz Bohra with a class of periodontal residents at the University of Pittsburgh, with PerioView endoscope images on the screen behind them', position: 'center 60%' },
  teachLecture: { src: teachingLecture, alt: 'Dr. Aziz Bohra giving a lecture on gum disease, with a PerioView endoscope unit at the side of the room', position: '60% center' },
  teachResidentsPerioview: { src: teachingResidentsPerioview, alt: 'Dr. Aziz Bohra with periodontal residents and faculty gathered around a PerioView endoscope unit', position: 'center 55%' },
  teachEndoscopyLecture: { src: teachingEndoscopyLecture, alt: 'A lecture slide titled Evolution of Dental Endoscopy, showing earlier endoscope systems and the PerioView', position: 'center 30%' },
  teachHandsOn: { src: teachingHandsOn, alt: 'Periodontal residents treating a patient with the PerioView endoscope during hands-on training', position: 'center 45%' },
  perioviewExplorer: { src: perioviewExplorerCloseup, alt: 'The PerioView explorer, a thin endoscope probe, held at the gumline during a deep cleaning', position: '40% center' },
  toothModel: { src: toothModelTray, alt: 'A tooth model on the tray of a dental treatment unit' },

  // ---- Doctors (portraits, 2:3)
  drBohra: { src: drBohra, alt: 'Portrait of Dr. Aziz Bohra, periodontist' },
  drChen: { src: drChen, alt: 'Portrait of Dr. Clark Chen' },
} satisfies Record<string, ImageSlot>;

export type ImageKey = keyof typeof images;

export function img(key: string): ImageSlot {
  const slot = (images as Record<string, ImageSlot>)[key];
  if (!slot) throw new Error(`Unknown image slot "${key}" (see src/data/images.ts)`);
  return slot;
}
