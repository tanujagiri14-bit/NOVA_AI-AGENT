import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import VoiceInterface from "@/components/VoiceInterface";

export default function Home() {
  return (
    <main className="flex h-screen w-full bg-[#020617] overflow-hidden relative text-white">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      
      <Sidebar />
      <VoiceInterface />
      <RightSidebar />
    </main>
  );
}
