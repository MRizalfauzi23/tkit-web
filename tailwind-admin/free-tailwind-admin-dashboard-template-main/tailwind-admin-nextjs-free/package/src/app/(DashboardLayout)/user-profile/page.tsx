import type { Metadata } from "next";
import UserProfile from "@/app/components/user-profile";

export const metadata: Metadata = {
  title: "user-profile",
};


const Notes = () => {

  return (
    <>
        <UserProfile/>
    </>
  );
};

export default Notes;
