import {
  mobile,
  backend,
  creator,
  web,
  javascript,
  typescript,
  reactjs,
  tailwind,
  nodejs,
  cloud,
  git,
  docker,
  java,
  kotlin,
  golang,
  python,
  appian,
  aws,
  boeing,
  nvidia,
  rust,
  threejs,
  saasLandingPage,
  parallaxPhotoGallery,
  dashboard,
  argos,
  spaceSelfie,
  birdRadio,
  whichCard,
  situsearch,
  patentagility,
  terrabrief,
  wordduel,
} from "../assets";
import {
  navLinks,
  serviceData,
  technologyData,
  experienceData,
  projectData,
  videos,
  getVideoUrl,
} from "../data/site";

const iconMap = {
  mobile,
  backend,
  creator,
  web,
  javascript,
  typescript,
  reactjs,
  tailwind,
  nodejs,
  cloud,
  git,
  docker,
  java,
  kotlin,
  golang,
  python,
  appian,
  aws,
  boeing,
  nvidia,
  rust,
  threejs,
};

const projectImageMap = {
  terrabrief,
  dashboard,
  argos,
  situsearch,
  patentagility,
  wordduel,
  birdRadio,
  whichCard,
  spaceSelfie,
  saasLandingPage,
  parallaxPhotoGallery,
};

const services = serviceData.map(({ iconKey, ...rest }) => ({
  ...rest,
  icon: iconMap[iconKey],
}));

const technologies = technologyData.map(({ iconKey, ...rest }) => ({
  ...rest,
  icon: iconMap[iconKey],
}));

const experiences = experienceData.map(({ iconKey, ...rest }) => ({
  ...rest,
  icon: iconMap[iconKey],
}));

const projects = projectData.map(({ imageKey, ...rest }) => ({
  ...rest,
  image: projectImageMap[imageKey],
}));

const testimonials = [
  {
    testimonial:
      "I thought it was impossible to make a website as beautiful as our product, but Samrat proved me wrong.",
    name: "Sara Lee",
    designation: "CFO",
    company: "Acme Co",
    image: "https://randomuser.me/api/portraits/women/4.jpg",
  },
  {
    testimonial: "Samrat is truly 牛逼",
    name: "Yue Wu",
    designation: "Founder",
    company: "YWCorp",
    image:
      "https://p.kindpng.com/picc/s/176-1761123_naruto-shippuden-madara-uchiha-clan-picsart-madara-uchiha.png",
  },
  {
    testimonial:
      "After Samrat optimized our website, our traffic increased by 50%. We can't thank them enough!",
    name: "Lisa Wang",
    designation: "CTO",
    company: "456 Enterprises",
    image: "https://randomuser.me/api/portraits/women/6.jpg",
  },
];

export {
  navLinks,
  services,
  technologies,
  experiences,
  testimonials,
  videos,
  projects,
  getVideoUrl,
};
