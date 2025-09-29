import { Moon, Sun } from "lucide-react";
import type React from "react";
import { useRef } from "react";
import styled from "styled-components";
import { useDarkMode } from "../../../contexts/darkMode";

const ThemeSelector: React.FC = () => {
	const { isDarkMode, toggleDarkMode } = useDarkMode();
	const darkLightToggleRef = useRef<HTMLDivElement>(null);

	return (
		<ToggleContainer
			onClick={toggleDarkMode}
			$darkMode={isDarkMode}
			ref={darkLightToggleRef}
		>
			<SunIcon $darkMode={isDarkMode}>
				<Sun size={20} />
			</SunIcon>
			<ToggleCircle $darkMode={isDarkMode}></ToggleCircle>
			<MoonIcon $darkMode={isDarkMode}>
				<Moon size={17} />
			</MoonIcon>
		</ToggleContainer>
	);
};

export default ThemeSelector;

const ToggleCircle = styled.div<{ $darkMode?: boolean }>`
  position: absolute;
  left: ${({ $darkMode }) => ($darkMode ? "auto" : "0.3125rem")}; 
  right: ${({ $darkMode }) => ($darkMode ? "0.3125rem" : "auto")}; 
  width: 1.1rem; 
  height: 1.1rem; 
  border-radius: 200px; 
  background-color: ${({ $darkMode }) => ($darkMode ? "rgb(109, 109, 109)" : "#FDB813")};
  z-index: 6;
  transition: background-color 0.4s ease-in-out, left 0.2s ease-in-out, width 0.2s ease-in-out;

  &:hover {
    background-color: ${({ $darkMode }) => ($darkMode ? "#FDB813" : "darkgrey")};
  }
  &:active {
    background-color: darkgrey;
  }

  @media (max-width: 1280px) { 
    width: 1rem; 
    height: 1rem; 
  }
`;

const ToggleContainer = styled.div<{ $darkMode?: boolean }>`
  width: 3.5rem;  
  height: 1.5rem;  
  border-radius: 1.25rem;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ $darkMode }) => ($darkMode ? "white" : "black")};
  transition: background-color 0.3s ease-in-out;
  z-index: 5;

  &:hover ${ToggleCircle} {
    width: ${({ $darkMode }) => ($darkMode ? "1.3rem" : "1.3rem")}; 
  }

  @media (max-width: 1280px) { 
    width: 3rem; 
    height: 1.25rem;  

    &:hover ${ToggleCircle} {
      width: ${({ $darkMode }) => ($darkMode ? "1.3rem" : "1.3rem")};
    }
  }
`;

const SunIcon = styled.div<{ $darkMode?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  right: auto;
  left: 0.3125rem;
  filter: invert(1);
  color: ${({ $darkMode }) => ($darkMode ? "white" : "black")};
  transition: opacity 0.3s ease-in-out;

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  @media (max-width: 1280px) {
    svg {
      width: 1.1rem;
      height: 1.1rem;
    }
  }
`;

const MoonIcon = styled.div<{ $darkMode?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  right: 0.4375rem;
  left: auto;
  filter: invert(1);
  color: ${({ $darkMode }) => ($darkMode ? "white" : "black")};
  transition: opacity 0.3s ease-in-out;

  svg {
    width: 1.03rem;
    height: 1.03rem;
  }

  @media (max-width: 1280px) {
    svg {
      width: 1.1rem;
      height: 1.1rem;
    }
  }
`;
