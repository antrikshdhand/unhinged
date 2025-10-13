import Button from "../components/button";
import { Card, CardContent } from "../components/card";
import { motion } from "framer-motion";
import { Heart, Shield, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="bg-cream min-h-screen text-gray-800">
      
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center px-6 py-20">
        <h2 className="text-4xl font-bold max-w-2xl mb-4">
          A new way to meet people who actually get you.
        </h2>
        <p className="text-lg text-gray-600 mb-8">
          Real connections start here. Minimal effort, meaningful matches.
        </p>
        <div className="flex gap-4">
          <Button className="btn--primary rounded-2xl px-6 py-3 text-lg shadow-md">
            Get Started
          </Button>
          <Button variant="outline" className="rounded-2xl px-6 py-3 text-lg">
            Learn More
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-8 py-20 grid md:grid-cols-3 gap-6 text-center">
        {[
          { icon: Users, title: "Build your profile", desc: "Add prompts & photos." },
          { icon: Heart, title: "Discover matches", desc: "Curated connections." },
          { icon: Shield, title: "Start conversations", desc: "Real chats, no endless swiping." },
        ].map((step, idx) => (
          <motion.div key={idx} className="rounded-2xl shadow-md bg-white" 
              whileHover={{ scale: 1.05 }}>
            <CardContent className="flex flex-col items-center py-10">
              <step.icon className="w-12 h-12 text-muted mb-4" />
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-gray-600 max-w-xs">{step.desc}</p>
            </CardContent>
          </motion.div>
        ))}
      </section>

      {/* Preview Profiles */}
      <section className="px-8 py-20 text-center">
        <h2 className="text-3xl font-bold mb-10">
          Designed to feel human, not like an app.
        </h2>
        <div className="flex py-20 gap-6 justify-center">
          {[1, 2, 3].map((p) => (
            <motion.div
              key={p}
              className="rounded-2xl shadow-md bg-white"
              whileHover={{ scale: 1.05 }}
            >
            <CardContent className="flex flex-col items-center py-10">
                <h3 className="text-xl font-semibold">Sample User {p}</h3>
                <p className="text-gray-600">“One of my favorite ways to spend a Sunday is…”</p>
              </CardContent>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust / Safety */}
      <section className="px-8 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Your safety comes first.</h2>
        <p className="text-gray-600 max-w-xl mx-auto mb-10">
          Every profile is verified. Photos are reviewed. Our community is built on respect and care.
        </p>
        <div className="flex justify-center gap-12">
          <Shield className="w-10 h-10 text-muted" />
          <Users className="w-10 h-10 text-muted" />
          <Heart className="w-10 h-10 text-muted" />
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to meet someone who feels right?</h2>
        <Button className="bg-accent text-gray-800 rounded-2xl px-8 py-4 text-lg shadow-md">
          Sign Up Today
        </Button>
      </section>

      {/* Footer */}
      <footer className="px-8 py-6 text-center text-gray-600 text-sm">
        <div className="flex justify-center gap-6 mb-4">
          <a href="#">About</a>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Contact</a>
        </div>
        <p>Made for real connections.</p>
      </footer>
    </div>
  );
}
