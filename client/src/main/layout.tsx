import React, { useRef } from 'react';
import { useSidebar } from '../contexts/sidebar';
import { useEffect } from 'react';
import { Outlet } from "react-router-dom";
import styled, { keyframes } from 'styled-components';

import Header from "../components/header";
import Intro from '../components/elements/intro';
import Sidebar from '../components/sidebar/sidebarMain';
import Release from '../components/elements/release';




export default function Layout() {

    const [isIntroducing, setIsIntroducing] = React.useState(true);
    const { isSidebarOpen } = useSidebar();


    // Disable scroll when sidebar is open
    useEffect(() => {
        document.body.style.overflow = isSidebarOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isSidebarOpen]);

    // Intro timeout
    useEffect(() => {
        const introTimeout = setTimeout(() => setIsIntroducing(false), 3000);
        return () => clearTimeout(introTimeout);
    }, []);

    const isDisabled = false;
    return (
        <>
            <IntroContainer $show={isIntroducing}>
                <Intro />
            </IntroContainer>
            <MainPageContainer $show={!isIntroducing}>
                {/* <DotLoader /> */}
                <MainPageWrapper $isSidebarOpen={isSidebarOpen} $isDisabled={isDisabled}>
                    <Sidebar />
                    <Release />
                    <Header />
                    <Outlet />
                </MainPageWrapper>
            </MainPageContainer>
        </>
    );
}

const MainPageWrapper = styled.div<{ $isSidebarOpen?: boolean; $isDisabled: boolean }>`
  width: 100%;
  min-height: 100vh;
  overflow-y: ${({ $isSidebarOpen, $isDisabled }) =>
        $isSidebarOpen || $isDisabled ? 'hidden' : 'auto'}; 
  display: flex;
  align-items: center;
  flex-direction: column;
  position: relative;
  pointer-events: ${({ $isDisabled }) => ($isDisabled ? 'none' : 'auto')};
  opacity: ${({ $isDisabled }) => ($isDisabled ? 0.1 : 1)};
`

const MainPageContainer = styled.div<{ $show: boolean }>`  
  animation: ${({ $show }) => ($show ? fadeIn : fadeOut)} 2s ease-in-out forwards;
  display: ${({ $show }) => ($show ? 'flex' : 'none')};
  width: 100%;
  min-height: 100vh;
  align-items: center;
  flex-direction: column;
  position: relative;
  /* background-color: pink; */
`;

const LayoutContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-height: 100vh;
  width: 100%;
`;


const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const IntroContainer = styled.div<{ $show: boolean }>`
  animation: ${({ $show }) => ($show ? fadeIn : fadeOut)} 1.5s ease-in-out forwards;
  display: ${({ $show }) => ($show ? 'flex' : 'none')};
  width: 100%;
  height: 100vh;
  position: absolute;
  z-index: 1000;
  /* background: black; */
`;