import React from "react";
import styled, { keyframes } from "styled-components";
import { useDarkMode } from "../../contexts/darkMode";

import VoteWiseDark from "../../../assets/voteWiseDark.png"
import VoteWiseLight from "../../../assets/voteWiseLight.png"

import FireDark from "../../../assets/fireDark.png"
import FireLight from "../../../assets/fireLight.png"

import StrengthDark from "../../../assets/strengthDark.png"
import StrengthLight from "../../../assets/strengthLight.png"

import Text from "./text";


const Intro: React.FC = () => {
    const { isDarkMode } = useDarkMode();
    const isMobile = window.innerWidth <= 768; // or use a hook if needed

    return (
        <Container $isDarkMode={isDarkMode}>
            <GlassWrapper $isMobile={isMobile}>
                <Glass src={isDarkMode ? StrengthDark : StrengthLight} className="retro" />
                <Glass src={isDarkMode ? FireDark : FireLight} className="aviation" />
                <Glass src={isDarkMode ? VoteWiseDark : VoteWiseLight} className="round" />

            </GlassWrapper>

            <Logo $isMobile = {isMobile}> 
                <Text size="2" variant="normal" fontWeight="200">
                    VoteWise
                </Text>
            </Logo>
        </Container>
    );
};

export default Intro;


const showRetro = keyframes`
  0%, 33%   { opacity: 1; }
  34%, 100% { opacity: 0; }
`;
const showAviation = keyframes`
  0%, 33%  { opacity: 0; }
  34%, 66% { opacity: 1; }
  67%,100% { opacity: 0; }
`;
const showRound = keyframes`
  0%, 66%  { opacity: 0; }
  67%,100% { opacity: 1; }
`;
const moveLeft = keyframes`to { transform: translateX(-2.2rem); }`;
const moveLeftMobile = keyframes`to { transform: translateX(-2rem); }`;

const moveRightFade = keyframes`to { opacity: 1; transform: translateX(2.2rem); }`;
const moveRightFadeMobile = keyframes`to { opacity: 1; transform: translateX(2rem); }`;

const Container = styled.div<{ $isDarkMode: boolean }>`
  width: 100%;
  height: 100vh;
  /* background: ${({ $isDarkMode }) => ($isDarkMode ? "#000" : "#fff")}; */
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const GlassWrapper = styled.div<{ $isMobile: boolean }>`
  position: absolute;
  width: ${({ $isMobile }) => ($isMobile ? '4.5rem' : '7rem')};
  animation: ${({ $isMobile }) => ($isMobile ? moveLeftMobile : moveLeft)} 1s ease-out forwards;
  animation-delay: 1.8s;
  z-index: 2;
  display: flex;
  align-items: center;
`;

const Logo = styled.div<{ $isMobile: boolean }>`
  position: absolute;
  width: ${({ $isMobile }) => ($isMobile ? '4.5rem' : '7rem')};
  opacity: 0;
  animation: ${({ $isMobile }) => ($isMobile ? moveRightFadeMobile : moveRightFade)} 1s ease-out forwards;
  animation-delay: 1.8s;
  z-index: 1;
`;


const Glass = styled.img`
  position: absolute;
  width: 4rem;
  height: auto;
  opacity: 0;

  /* play each “show” animation twice               ↓ iteration-count */
  &.retro    { animation: ${showRetro}    0.8s linear 0s 2 forwards; }
  &.aviation { animation: ${showAviation} 0.8s linear 0s 2 forwards; }
  &.round    { animation: ${showRound}    0.8s linear 0s 2 forwards; }
`;

