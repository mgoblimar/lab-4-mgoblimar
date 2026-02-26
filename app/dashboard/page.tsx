"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then(res => res.json())
      .then(data => {
        if (data?.image) {
          setProfileImage(data.image);
        }
      });
  }, []);

  const uploadProfile = async () => {
    if (!file) return;

    const userId = document.cookie.split("=")[1];

    const { error } = await supabase.storage
      .from("profile-images")
      .upload(`${userId}.png`, file, {
        upsert: true,
      });

    if (error) {
      console.error(error);
      return;
    }

    const { data } = supabase.storage
      .from("profile-images")
      .getPublicUrl(`${userId}.png`);

    const response = await fetch("/api/profile-image", {
      method: "POST",
      body: JSON.stringify({ image: data.publicUrl }),
      headers: { "Content-Type": "application/json" },
    });

    const updatedUser = await response.json();

    setProfileImage(updatedUser.image); // 🔥 instantly update UI
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Dashboard</h1>

      <h3>Profile Picture</h3>

      {/*  SHOW EXISTING IMAGE */}
      {profileImage && (
        <img
          src={`${profileImage}?t=${Date.now()}`}
          alt="Profile"
          style={{ width: 150, height: 150, borderRadius: "50%" }}
        />
      )}

      <br /><br />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={uploadProfile}>Upload</button>
    </div>
  );
}