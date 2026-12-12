import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Flyover from "@/components/Flyover";
import Carousel from "@/components/Carousel";
import Contact from "@/components/Contact";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Flyover />
        <Carousel />
        <Contact />
      </main>
    </>
  );
}
