import React, { useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import MapExplorer from '../MapExplorer/MapExplorer';



const ComparisonBody: React.FC = () => {



  return (

    <HomepageContainer >
      {/* <DevelopersNoteZoheb /> */}
      <MapExplorer/>
    </HomepageContainer>

  );
};
export default ComparisonBody;


const HomepageContainer = styled.div`
  position: relative;
  width: 100%;
  min-height: 100vh;     
  display: flex;
  /* margin-top: 5%; */
  /* padding-top: 5%; */
  flex-direction: column;
`;
