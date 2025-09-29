import React from "react";
import styled from "styled-components";

import Text from "./text";

import MainLogoDark from "../../../assets/voteWiseDark.png"
import MainLogoLight from "../../../assets/voteWiseLight.png"

import { useDarkMode } from "../../contexts/darkMode";

const Logo: React.FC<{ size?: number }> = () => {  // Set default size
    const { isDarkMode } = useDarkMode();


    return (
        <LogoContainer>
            <StyledLogo src={isDarkMode ? MainLogoDark : MainLogoLight} alt="Logo" />
            <Text size="1rem" variant="normal" fontWeight="100">
                VoteWise
            </Text>
        </LogoContainer>
    );
}

export default Logo;

const LogoContainer = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    /* background-color: blue; */
    /* width: 100%; */
    /* margin-top: 10px;
    padding-top: 10px;
    margin-left: 10px;
    padding-left: 10px; */
    /* flex: 1; */
    /* padding-right: 6rem; */
`;

const StyledLogo = styled.img`
    width: 1.8rem;
`;
