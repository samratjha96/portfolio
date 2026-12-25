import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { slideIn } from "../utils/motion";

const EarthCanvas = lazy(() => import("./canvas/Earth"));

// The globe is decorative. A failed download must not remove the contact form.
class EarthBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const WEB3FORMS_KEY = "93d0e20c-3f99-44c1-98ab-0b1d8db713c4";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState(false);
  const [showEarth, setShowEarth] = useState(false);
  const [earthFailed, setEarthFailed] = useState(false);
  const earthHost = useRef(null);

  useEffect(() => {
    if (!earthHost.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowEarth(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(earthHost.current);
    return () => observer.disconnect();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSentEmail(false);

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: form.name,
          email: form.email,
          message: form.message,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSentEmail(true);
        setForm({ name: "", email: "", message: "" });
      } else {
        throw new Error(data.message);
      }
    } catch {
      alert("Something went wrong when sending the email. Please try again in a bit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="xl:mt-12 xl:flex-row flex-col-reverse flex gap-10 overflow-hidden">
      <motion.div
        variants={slideIn("left", "tween", 0.2, 1)}
        className={`${earthFailed ? "flex-1" : "flex-[0.75]"} bg-black-100 p-8 rounded-2xl`}
      >
        <p className={styles.sectionSubText}>Get in touch</p>
        <h3 className={styles.sectionHeadText}>Contact.</h3>
        <p className="text-secondary text-[14px] mt-2">
          Interested in collaborating or have a project in mind? I'd love to hear from you. You can
          also check out my{" "}
          <a href="#work" className="underline text-[#915eff] hover:text-white">
            work experience
          </a>{" "}
          or browse my{" "}
          <a href="#projects" className="underline text-[#915eff] hover:text-white">
            projects
          </a>
          .
        </p>

        <form onSubmit={handleSubmit} className="mt-12 flex flex-col gap-8">
          <label className="flex flex-col">
            <span className="text-white font-normal mb-4">Your Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="What's your name?"
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outlined-none border-none font-normal"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-white font-normal mb-4">Your Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="What's your email?"
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outlined-none border-none font-normal"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-white font-normal mb-4">Your Message</span>
            <textarea
              rows="7"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Let's connect"
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outlined-none border-none font-normal"
            />
          </label>

          <button
            type="submit"
            className="bg-tertiary py-3 px-8 outline-none w-fit text-white font-semibold shadow-md shadow-primary rounded-xl"
          >
            {loading ? "Sending..." : "Send"}
          </button>
          {sentEmail && <span className="text-[green] font-normal mb-4">Successfully sent!</span>}
        </form>
      </motion.div>

      {!earthFailed && (
        <motion.div
          ref={earthHost}
          variants={slideIn("right", "tween", 0.2, 1)}
          className="relative xl:flex-1 xl:h-auto md:h-[550px] h-[350px]"
        >
          <EarthBoundary onError={() => setEarthFailed(true)}>
            <Suspense fallback={null}>{showEarth && <EarthCanvas />}</Suspense>
          </EarthBoundary>
        </motion.div>
      )}
    </div>
  );
};

export default SectionWrapper(Contact, "contact");
