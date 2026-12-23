import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Media from "./components/Media";
import Projects from "./components/Projects";
import Tech from "./components/Tech";
import { BlogList, BlogPost } from "./components/blog";
import HomeMeta from "./components/HomeMeta";

const Home = () => {
  const { hash } = useLocation();

  // Scroll to hash after component mounts (DOM is ready)
  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView();
      }
    }
  }, [hash]);

  return (
    <div className="relative z-0 bg-primary">
      <HomeMeta />
      <Navbar />
      <Hero />
      <Projects />
      <Experience />
      <Tech />
      <Media />
      <div className="relative z-0">
        <Contact />
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<BlogList />} />
      <Route path="/blog/" element={<BlogList />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/blog/:slug/" element={<BlogPost />} />
    </Routes>
  );
};

export default App;
