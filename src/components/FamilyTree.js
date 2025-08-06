import React, { useState, useRef, useCallback, useEffect } from 'react';
import Tree from 'react-d3-tree';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Card, Badge } from 'react-bootstrap';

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
        avatarUrl: member.avatarUrl || null,
        gender: member.gender || 'male', // Default to male if not specified
      },
      children: childNodes.length > 0 ? childNodes : undefined,
    };
  };
  
  return buildNode(root);
};

// Custom node renderer
const CustomNodeComponent = ({ nodeDatum, onNodeClick }) => {
  // Gender-specific colors
  const genderColors = {
    male: '#4C51BF', // indigo for males
    female: '#D53F8C', // pink for females
  };
  
  // Generate a deterministic color based on the name if no gender specified
  const getNodeColor = (name, gender) => {
    // If gender is specified, use gender-specific color
    if (gender && genderColors[gender]) {
      return genderColors[gender];
    }
    
    // Otherwise, use name-based color
    const colors = [
      '#5D69DB', // primary
      '#38B2AC', // teal
      '#4C51BF', // indigo
      '#805AD5', // purple
      '#D53F8C', // pink
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };
  
  // Get first letter of name for the avatar
  const nameInitial = nodeDatum.name.charAt(0).toUpperCase();
  const gender = nodeDatum.attributes?.gender || 'male';
  const nodeColor = getNodeColor(nodeDatum.name, gender);
  const hasImage = nodeDatum.attributes?.avatarUrl;
  
  return (
    <g onClick={() => onNodeClick(nodeDatum.id)}>
      {/* Drop shadow filter */}
      <defs>
        <filter id={`shadow-${nodeDatum.id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.3)" />
        </filter>
        {hasImage && (
          <pattern 
            id={`image-${nodeDatum.id}`} 
            x="0" 
            y="0" 
            height="1" 
            width="1"
            patternUnits="objectBoundingBox"
          >
            <image 
              x="0" 
              y="0" 
              height="50" 
              width="50" 
              xlinkHref={nodeDatum.attributes.avatarUrl}
              preserveAspectRatio="xMidYMid slice"
            />
          </pattern>
        )}
      </defs>
      
      {/* Circle with image or color */}
      <circle 
        r={25} 
        fill={hasImage ? `url(#image-${nodeDatum.id})` : nodeColor} 
        style={{ filter: `url(#shadow-${nodeDatum.id})` }}
        stroke="white"
        strokeWidth="2"
      />
      
      {/* Initial letter in the circle (only if no image) */}
      {!hasImage && (
        <text 
          textAnchor="middle" 
          fill="white" 
          dy=".3em"
          style={{ fontSize: '16px', fontWeight: 'bold' }}
        >
          {nameInitial}
        </text>
      )}
      
      {/* Gender icon */}
      <g transform="translate(28, -15)">
        <circle
          r="8"
          fill={nodeDatum.attributes?.gender === 'female' ? '#D53F8C' : '#4C51BF'}
          stroke="white"
          strokeWidth="1"
        />
        <text
          textAnchor="middle"
          fill="white"
          dy=".3em"
          style={{ fontSize: '8px', fontWeight: 'bold' }}
        >
          {nodeDatum.attributes?.gender === 'female' ? '♀' : '♂'}
        </text>
      </g>
      
      {/* Name text */}
      <text 
        fill="#2E3856" 
        x="35" 
        y="0" 
        style={{ 
          fontSize: '14px', 
          fontWeight: 'bold',
          filter: 'drop-shadow(0px 1px 1px rgba(0,0,0,0.1))'
        }}
      >
        {nodeDatum.name}
      </text>
      
      {/* Birth-death years */}
      <text 
        fill="#6B7280" 
        x="35" 
        y="20" 
        style={{ 
          fontSize: '12px',
          filter: 'drop-shadow(0px 1px 1px rgba(255,255,255,0.8))'
        }}
      >
        {nodeDatum.attributes?.birth} - {nodeDatum.attributes?.death}
      </text>
    </g>
  );
};

const FamilyTree = ({ members }) => {
  const navigate = useNavigate();
  const [selectedRoot, setSelectedRoot] = useState(members.length > 0 ? members[0].id : null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    gender: 'all',
    livingStatus: 'all',
    minAge: 0,
    maxAge: 120,
    minBirthYear: 1900,
    maxBirthYear: 2025
  });
  const containerRef = useRef(null);
  
  // Handle window resize and initial dimensions
  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.offsetWidth,
        height: isFullScreen ? window.innerHeight - 120 : 600, // Adjust height based on fullscreen mode
      });
      
      // Reset the translate when switching to fullscreen
      if (isFullScreen) {
        setTranslate({ x: containerRef.current.offsetWidth / 2, y: 80 });
      }
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: isFullScreen ? window.innerHeight - 120 : 600,
        });
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isFullScreen]);
  
  // Handle zoom in and out
  const handleZoomIn = () => {
    setZoom(prevZoom => Math.min(prevZoom + 0.2, 3)); // Max zoom level: 3x
  };
  
  const handleZoomOut = () => {
    setZoom(prevZoom => Math.max(prevZoom - 0.2, 0.5)); // Min zoom level: 0.5x
  };
  
  // Handle fullscreen toggle
  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  // Toggle filters panel
  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };
  
  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Calculate age for filtering
  const calculateAge = (birthDate, deathDate) => {
    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();
    let age = end.getFullYear() - birth.getFullYear();
    const monthDiff = end.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };
  
  // Filter members based on criteria
  const filteredMembers = members.filter(member => {
    // Gender filter
    if (filters.gender !== 'all' && member.gender !== filters.gender) {
      return false;
    }
    
    // Living status filter
    if (filters.livingStatus === 'living' && member.deathDate) {
      return false;
    }
    if (filters.livingStatus === 'deceased' && !member.deathDate) {
      return false;
    }
    
    // Age filter
    const age = calculateAge(member.birthDate, member.deathDate);
    if (age < filters.minAge || age > filters.maxAge) {
      return false;
    }
    
    // Birth year filter
    const birthYear = new Date(member.birthDate).getFullYear();
    if (birthYear < filters.minBirthYear || birthYear > filters.maxBirthYear) {
      return false;
    }
    
    return true;
  });
  
  const handleNodeClick = useCallback((nodeId) => {
    navigate(`/member/${nodeId}`);
  }, [navigate]);
  
  // Transform members data into tree structure
  const treeData = selectedRoot ? buildTreeData(filteredMembers, selectedRoot) : null;
  
  // Find oldest members with no parents as potential roots
  const potentialRoots = filteredMembers
    .filter(m => m.parents.length === 0)
    .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate));
  
  return (
    <Container fluid className="py-4 px-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">
          <i className="fas fa-project-diagram me-2" style={{ color: '#5D69DB' }}></i>
          Family Tree
        </h1>
        
        <div className="root-selector d-flex align-items-center">
          <label htmlFor="rootSelect" className="form-label me-2 mb-0">Root:</label>
          <select 
            id="rootSelect"
            className="form-select form-select-sm" 
            value={selectedRoot || ''}
            onChange={e => setSelectedRoot(e.target.value)}
            style={{ width: '200px' }}
          >
            {potentialRoots.map(member => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <Card className={`tree-container mb-4 ${isFullScreen ? 'fullscreen-tree' : ''}`}>
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted">
              <i className="fas fa-info-circle me-1"></i>
              Click on any node to view details
            </span>
            <div className="d-flex">
              <button 
                className="btn btn-sm btn-outline-secondary me-2"
                onClick={handleZoomOut}
              >
                <i className="fas fa-search-minus me-1"></i>
                Zoom Out
              </button>
              <button 
                className="btn btn-sm btn-outline-secondary me-2"
                onClick={handleZoomIn}
              >
                <i className="fas fa-search-plus me-1"></i>
                Zoom In
              </button>
              <button 
                className={`btn btn-sm btn-outline-info me-2`}
                onClick={toggleFilters}
              >
                <i className="fas fa-filter me-1"></i>
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
              <button 
                className={`btn btn-sm ${isFullScreen ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={toggleFullScreen}
              >
                <i className={`fas ${isFullScreen ? 'fa-compress-alt' : 'fa-expand-alt'} me-1`}></i>
                {isFullScreen ? 'Exit Full Screen' : 'Full Screen'}
              </button>
            </div>
          </div>
          
          {/* Filter Panel */}
          {showFilters && (
            <div className="filter-panel mt-3 p-3 border rounded bg-light shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0"><i className="fas fa-filter me-2"></i>Filter Family Tree</h6>
                <span className="badge bg-primary">Showing {filteredMembers.length} of {members.length} members</span>
              </div>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Gender</label>
                  <select 
                    className="form-select form-select-sm"
                    name="gender"
                    value={filters.gender}
                    onChange={handleFilterChange}
                  >
                    <option value="all">All</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Living Status</label>
                  <select
                    className="form-select form-select-sm"
                    name="livingStatus"
                    value={filters.livingStatus}
                    onChange={handleFilterChange}
                  >
                    <option value="all">All</option>
                    <option value="living">Living</option>
                    <option value="deceased">Deceased</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Age Range</label>
                  <div className="d-flex align-items-center">
                    <input
                      type="number"
                      className="form-control form-control-sm me-2"
                      name="minAge"
                      value={filters.minAge}
                      onChange={handleFilterChange}
                      min="0"
                      max="120"
                    />
                    <span className="me-2">to</span>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="maxAge"
                      value={filters.maxAge}
                      onChange={handleFilterChange}
                      min="0"
                      max="120"
                    />
                  </div>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Birth Year Range</label>
                  <div className="d-flex align-items-center">
                    <input
                      type="number"
                      className="form-control form-control-sm me-2"
                      name="minBirthYear"
                      value={filters.minBirthYear}
                      onChange={handleFilterChange}
                      min="1900"
                      max="2025"
                    />
                    <span className="me-2">to</span>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="maxBirthYear"
                      value={filters.maxBirthYear}
                      onChange={handleFilterChange}
                      min="1900"
                      max="2025"
                    />
                  </div>
                </div>
              </div>
              <div className="text-end mt-3">
                <button className="btn btn-sm btn-secondary" onClick={() => setFilters({
                  gender: 'all',
                  livingStatus: 'all',
                  minAge: 0,
                  maxAge: 120,
                  minBirthYear: 1900,
                  maxBirthYear: 2025
                })}>
                  <i className="fas fa-undo me-1"></i> Reset Filters
                </button>
              </div>
            </div>
          )}
        </Card.Header>
        
        <Card.Body 
          ref={containerRef} 
          style={{ 
            height: isFullScreen ? 'calc(100vh - 180px)' : '600px', 
            overflow: 'hidden',
            background: 'linear-gradient(to bottom, #f8faff, #ffffff)',
            transition: 'height 0.3s ease'
          }}
        >
          {treeData ? (
            <div className="tree-wrapper">
              <Tree
                data={treeData}
                orientation="vertical"
                pathFunc="step"
                translate={{ x: dimensions.width / 2, y: 80 }}
                nodeSize={{ x: 200, y: 120 }}
                separation={{ siblings: 1.5, nonSiblings: 2 }}
                renderCustomNodeElement={(rd3tProps) => (
                  <CustomNodeComponent 
                    {...rd3tProps} 
                    onNodeClick={handleNodeClick}
                  />
                )}
                zoom={zoom}
                scaleExtent={{ min: 0.5, max: 3 }}
                enableLegacyTransitions={true}
                pathClassFunc={() => 'custom-link'}
                onUpdate={(state) => {
                  // Keep track of zoom and translate for persistence
                  if (state.zoom !== zoom) {
                    setZoom(state.zoom);
                  }
                }}
              />
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="empty-tree-icon mb-3">
                <i className="fas fa-seedling" style={{ fontSize: '4rem', color: '#5D69DB', opacity: 0.4 }}></i>
              </div>
              <h3>No family tree data available</h3>
              <p className="text-muted">Add family members to see the tree visualization</p>
              <Link to="/add" className="btn btn-primary mt-2">
                <i className="fas fa-user-plus me-1"></i>
                Add Family Member
              </Link>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default FamilyTree;
