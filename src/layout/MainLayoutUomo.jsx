import React, { useEffect } from "react";
import HeaderUomo from "./HeaderUomo";
import FooterUomo from "./FooterUomo";
import AuthModal from "./AuthModal";
import { documentLanguage } from "../lib/storeSeo.mjs";
import { useRouter } from "next/router";

const MainLayoutUomo = ({ children }) => {
  const route = useRouter();
  useEffect(() => {
    document.documentElement.lang = documentLanguage(route.pathname);
  }, [route.pathname]);

  useEffect(() => {
    // Add the class to the <body> tag for Uomo style
    const body = document.body;
    body.classList.add("uomo-template");
    body.classList.remove("style-2");

    // Clean up the class when the component unmounts
    return () => {
      body.classList.remove("uomo-template");
    };
  }, []);

  return (
    <>
      <AuthModal />
      <HeaderUomo />
      
      {children}
      
      <FooterUomo />
    </>
  );
};

export default MainLayoutUomo;
