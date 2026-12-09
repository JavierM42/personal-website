import { motion, useAnimation, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

export default function ModeAwareColors() {
  const light = useAnimation();
  const dark = useAnimation();
  const darkTop = useAnimation();

  useEffect(() => {
    light.set({ x: "18px", y: "-18px" });
    dark.set({ x: "-18px", y: "18px" });
    darkTop.set({ x: "-18px", y: "18px", opacity: 0 });
  });

  const animate = async () => {
    light.start({
      x: "50px",
      y: "-50px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    darkTop.start({
      x: "-50px",
      y: "50px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    await dark.start({
      x: "-50px",
      y: "50px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    if (!ref.current) return;
    darkTop.set({ opacity: 1 });
    light.start({
      x: "32px",
      y: "-32px",
      transition: {
        duration: 0.9,
      },
    });
    darkTop.start({
      x: "-32px",
      y: "32px",
      transition: {
        duration: 0.9,
      },
    });
    await dark.start({
      x: "-32px",
      y: "32px",
      transition: {
        duration: 0.9,
      },
    });
    if (!ref.current) return;
    light.start({
      x: "0px",
      y: "0px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    darkTop.start({
      x: "0px",
      y: "0px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    await dark.start({
      x: "0px",
      y: "0px",
      transition: {
        duration: 1.2,
        delay: 1,
      },
    });
    if (!ref.current) return;
    darkTop.set({ opacity: 0 });
    light.start({
      x: "18px",
      y: "-18px",
      transition: {
        duration: 0.9,
      },
    });
    darkTop.start({
      x: "-18px",
      y: "18px",
      transition: {
        duration: 0.9,
      },
    });
    await dark.start({
      x: "-18px",
      y: "18px",
      transition: {
        duration: 0.9,
      },
    });
    if (!ref.current) return;
    animate();
  };

  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!shouldReduceMotion) {
      animate();
    }
  }, [shouldReduceMotion]);

  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className="relative z-10 w-32 h-32" ref={ref}>
      <svg
        stroke="currentColor"
        viewBox="0 0 100 100"
        className="absolute inset-0"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <motion.polygon
          points="51,1 99,1 99,49 51,49"
          className="fill-primary stroke-on-primary-container"
          animate={dark}
        />
        <motion.polygon
          points="1,51 49,51 49,99, 1,99"
          className="fill-primary-container stroke-on-primary-container"
          animate={light}
        />
        <motion.polygon
          points="51,1 99,1 99,49 51,49"
          className="fill-primary stroke-on-primary-container"
          animate={darkTop}
        />
      </svg>
    </div>
  );
}
