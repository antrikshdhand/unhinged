import Button from "../components/button";
import { Card, CardContent } from "../components/card";
import { motion } from "framer-motion";
import { Heart, Shield, Users } from "lucide-react";
import { useNavigate } from "react-router-dom"; 
import "../styles/landing.css";

export default function Landing() {
  const navigate = useNavigate(); 

  return (
    <div className="bg-cream min-h-screen text-gray-800">
      
      {/* Hero Section */}
      <section
        className="flex flex-col items-center justify-center text-center px-6 py-36"
        style={{ minHeight: "60vh" }}
      >        <h2 className="text-4xl font-bold max-w-2xl mb-4">
          A new way to meet people who actually get you.
        </h2>
        <p className="text-lg text-gray-600 mb-8">
          Real connections start here. Minimal effort, meaningful matches.
        </p>
        <div className="flex gap-4">
          <Button className="btn--primary rounded-2xl px-6 py-3 text-lg" 
            onClick={() => navigate("/register")}>
            Get Started
          </Button>
          <Button variant="outline" className="rounded-2xl px-6 py-3 text-lg"
            onClick={() => navigate("/guest")}>
            Learn More
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-8 py-10 grid md:grid-cols-3 gap-8 text-center">
        {[
          { icon: Users, title: "Build your profile", desc: "Add prompts & photos." },
          { icon: Heart, title: "Discover matches", desc: "Curated connections." },
          { icon: Shield, title: "Start conversations", desc: "Real chats, no endless swiping." },
        ].map((step, idx) => (
          <Card key={idx} className="rounded-2xl shadow-md bg-white">
            <CardContent className="flex flex-col items-center py-10 ">
              <step.icon className="w-12 h-12 text-muted " />
              <h3 className="text-xl font-semibold">{step.title}</h3>
              <p className="text-gray-600 max-w-xs">{step.desc}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Preview Profiles */}
      {/* <section className="px-8 py-20 bg-stone text-center">
        <h2 className="text-3xl font-bold mb-10">
          Designed to feel human, not like an app.
        </h2>
        <div className="flex gap-6 justify-center overflow-x-auto">
          {[1, 2, 3].map((p) => (
            <motion.div
              key={p}
              className="w-72 rounded-2xl shadow-lg bg-white p-6 flex flex-col gap-4"
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-40 bg-gray-200 rounded-xl mb-4"></div>
              <h3 className="text-xl font-semibold">Sample User {p}</h3>
              <p className="text-gray-600">“One of my favorite ways to spend a Sunday is…”</p>
            </motion.div>
          ))}
        </div>
      </section> */}

      {/* Trust / Safety */}
      <section className="px-8 py-20 text-center bg-white">
        <h2 className="text-3xl font-bold mb-6">Your safety comes first
         <Shield className="w-10 h-148 text-muted" /></h2>
        <p className="text-gray-600 max-w-xl mx-auto mb-10">
          Every profile is verified. Photos are reviewed. Our community is built on respect and care.
        </p>
        <div className="flex justify-center gap-12">
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-20 bg-stone text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to meet someone who feels right?</h2>
        <Button
          className="nt text-gray-800 rounded-2xl px-8 py-4 text-lg shadow-md"
          onClick={() => navigate("/register")} 
        >
          Sign Up
        </Button>
        <Button
          variant="outline"
          className="bg-white text-gray-800 rounded-2xl px-8 py-4 text-lg shadow-md"
          onClick={() => navigate("/login")}
        >
          Login
        </Button>
      </section>

      {/* Footer */}
      <footer className="bg-stone py-6 text-center text-gray-600 text-sm">
        {/* <div className="flex justify-center gap-6 mb-4">
          <a href="#">About</a>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Contact</a>
        </div> */}
        <p>Made for real connections.</p>
      </footer>
    </div>
  );
}
