import React, { useState, useRef, useCallback, useEffect } from 'react';
import Tree from 'react-d3-tree';
import { useNavigate } from 'react-router-dom';
import { Container, Card } from 'react-bootstrap';

// Helper function to transform family data to a tree structure
const buildTreeData = (members, rootId) => {
  const findMember = (id) => members.find(m => m.id === id);
  const root = findMember(rootId);
  
  if (!root) return null;
  
  const buildNode = (member) => {
    // Build children nodes recursively
    const childNodes = member.children
      .map(childId => findMember(childId))
      .filter(Boolean)
      .map(buildNode);
    
    return {
      name: member.name,
      id: member.id,
      attributes: {
        birth: new Date(member.birthDate).getFullYear(),
        death: member.deathDate ? new Date(member.deathDate).getFullYear() : 'Present',
      },
      children: childNodes.length > 0 ? childNodes : undefined,
    };
  };
  
  return buildNode(root);
};

// Custom node renderer
const CustomNodeComponent = ({ nodeDatum, onNodeClick }) => (
  <g onClick={() => onNodeClick(nodeDatum.id)}>
    <circle r={20} fill="#8899ff" />
    <text fill="white" strokeWidth="0.5" x="25" y="0" style={{ fontSize: '12px' }}>
      {nodeDatum.name}
    </text>
    <text fill="#333" strokeWidth="0" x="25" y="15" style={{ fontSize: '10px' }}>
      {nodeDatum.attributes?.birth} - {nodeDatum.attributes?.death}
    </text>
  </g>
);

const FamilyTree = ({ members }) => {
  const navigate = useNavigate();
  const [selectedRoot, setSelectedRoot] = useState(members.length > 0 ? members[0].id : null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef(null);
  
  // Handle window resize and initial dimensions
  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.offsetWidth,
        height: 600, // Fixed height
      });
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: 600,
        });
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const handleNodeClick = useCallback((nodeId) => {
    navigate(`/member/${nodeId}`);
  }, [navigate]);
  
  // Transform members data into tree structure
  const treeData = selectedRoot ? buildTreeData(members, selectedRoot) : null;
  
  // Find oldest members with no parents as potential roots
  const potentialRoots = members
    .filter(m => m.parents.length === 0)
    .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate));
  
  return (
    <Container className="py-4">
      <h1>Family Tree</h1>
      
      <div className="mb-3">
        <label htmlFor="rootSelect" className="form-label">Select Root Member:</label>
        <select 
          id="rootSelect"
          className="form-select" 
          value={selectedRoot || ''}
          onChange={e => setSelectedRoot(e.target.value)}
        >
          {potentialRoots.map(member => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>
      
      <Card>
        <Card.Body ref={containerRef} style={{ height: '600px', overflow: 'hidden' }}>
          {treeData ? (
            <Tree
              data={treeData}
              orientation="vertical"
              pathFunc="step"
              translate={{ x: dimensions.width / 2, y: 50 }}
              nodeSize={{ x: 120, y: 100 }}
              separation={{ siblings: 1.5, nonSiblings: 2 }}
              renderCustomNodeElement={(rd3tProps) => (
                <CustomNodeComponent 
                  {...rd3tProps} 
                  onNodeClick={handleNodeClick}
                />
              )}
              enableLegacyTransitions={true}
            />
          ) : (
            <div className="text-center py-5">
              <h3>No family tree data available</h3>
              <p>Add family members to see the tree visualization</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default FamilyTree;
