import Nav from "@/components/Nav";
import Intro from "@/components/Intro";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Beyond from "@/components/Beyond";
import Flyover from "@/components/Flyover";
import Carousel from "@/components/Carousel";
import Contact from "@/components/Contact";
import SmoothScroll from "@/components/SmoothScroll";
import SeasonFall from "@/components/SeasonFall";
import Reveal from "@/components/Reveal";
import Cursor from "@/components/Cursor";
import Marquee from "@/components/Marquee";
import Fx from "@/components/Fx";

export default function Home() {
  return (
    <>
      <Intro />
      <SmoothScroll />
      <Reveal />
      <Nav />
      <main>
        <Hero />
        <About />
        <Flyover />
        <Carousel />
        <Marquee />
        <Beyond />
        <Contact />
      </main>
      <SeasonFall />
      <Fx />
      <Cursor />
    </>
  );
}
