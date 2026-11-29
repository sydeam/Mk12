import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(SplitText, CustomEase, ScrollTrigger);
  CustomEase.create('mtOut', '0.16,1,0.3,1');
  CustomEase.create('mtInOut', '0.76,0,0.24,1');
}

export { gsap, ScrollTrigger, SplitText, CustomEase };
