import React  from 'react';
import styled from "styled-components";



const VoteWise: React.FC = () => {
    return (
        <div>
            <h1>Testing VoteWise Client packages.</h1>
            <Button>Click</Button>
        </div>
    );
};
export default VoteWise;


const Button = styled.button`
  background: green;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;

  &:hover {
    background: #0056b3;
  }
`;