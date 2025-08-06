import React, { useState, useRef, useCallback, useEffect } from 'react';
import Tree from 'react-d3-tree';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Card, Badge } from 'react-bootstrap';

// Helper function to transform family data to a tree structure
const buildTreeData = (members, rootId, processedIds = new Set(), maxDepth = 0) => {
  // Helper to find a member by ID
  const findMember = (id) => members.find(m => m.id === id);
  const root = findMember(rootId);
  
  // Safety check for invalid root
  if (!root) {
    console.error(`Root member with ID ${rootId} not found`);
    return null;
  }
  
  // Safety check for circular reference at root level
  if (processedIds.has(rootId)) {
    console.warn(`Circular reference detected at root level for ID ${rootId}`);
    return null;
  }
  
  // Debug the total number of members
  console.log(`Building tree with ${members.length} total members, root: ${root.name} (${rootId})`);
  
  // Initialize tracking objects for optimized tree building
  const globalProcessed = new Set(processedIds);
  const seenMembers = new Map(); // Track depth at which we've seen each member
  const circularRefs = new Set(); // Track known circular references
  
  // Recursively build the tree structure
  const buildNode = (member, depth = 0, ancestorChain = new Set()) => {
    // Create a copy of the ancestor chain for this branch
    const currentAncestors = new Set(ancestorChain);
    
    // Check for circular references in current branch
    if (currentAncestors.has(member.id)) {
      circularRefs.add(member.id);
      console.warn(`Circular reference detected for member ${member.name} (${member.id}) at depth ${depth}`);
      return {
        name: member.name + " (↩)",
        id: member.id + "_ref_" + depth + "_" + Date.now(), // Unique ID
        attributes: {
          birth: new Date(member.birthDate).getFullYear(),
          death: member.deathDate ? new Date(member.deathDate).getFullYear() : 'Present',
          avatarUrl: member.avatarUrl || null,
          gender: member.gender || 'male',
          depth: depth,
          isCircularRef: true
        },
        children: [] // Stop recursion for circular references
      };
    }
    
    // Add current member to ancestor chain
    currentAncestors.add(member.id);
    globalProcessed.add(member.id);
    
    // Check if we should limit depth - ONLY if maxDepth is explicitly set
    // When maxDepth is 0, show all generations (unlimited depth)
    const shouldLimitDepth = maxDepth > 0 && depth >= maxDepth;
    
    // Check if the member has children
    const hasChildren = member.children && Array.isArray(member.children) && member.children.length > 0;
    
    // Process children if we haven't reached the max depth or if maxDepth is 0 (unlimited)
    const childNodes = [];
    
    if (!shouldLimitDepth && hasChildren) {
      // Process each child
      for (const childId of member.children) {
        const child = findMember(childId);
        
        // Skip invalid children
        if (!child) {
          console.warn(`Child with ID ${childId} not found for parent ${member.name} (${member.id})`);
          continue;
        }
        
        // Use more permissive reference handling to ensure more complete tree display
        // Only create a reference node if we've already seen this member in THIS SPECIFIC ancestor chain
        if (currentAncestors.has(child.id)) {
          // Create a reference node without recursing further
          childNodes.push({
            name: child.name + " (↩)",
            id: child.id + "_ref_" + depth + "_" + Date.now(),
            attributes: {
              birth: new Date(child.birthDate).getFullYear(),
              death: child.deathDate ? new Date(child.deathDate).getFullYear() : 'Present',
              avatarUrl: child.avatarUrl || null,
              gender: child.gender || 'male',
              depth: depth + 1,
              isReference: true
            },
            children: [] // Don't expand references
          });
          continue;
        }
        
        // Build the child node with updated ancestor chain
        const childNode = buildNode(child, depth + 1, currentAncestors);
        if (childNode) {
          childNodes.push(childNode);
        }
      }
    }
    
    // Create and return the node with all child nodes, regardless of count
    // This ensures even leaf nodes are properly rendered
    return {
      name: member.name,
      id: member.id,
      attributes: {
        birth: new Date(member.birthDate).getFullYear(),
        death: member.deathDate ? new Date(member.deathDate).getFullYear() : 'Present',
        avatarUrl: member.avatarUrl || null,
        gender: member.gender || 'male',
        depth: depth,
        hasHiddenChildren: hasChildren && shouldLimitDepth // Flag for nodes with hidden children due to depth limit
      },
      children: childNodes // Always include children array, even if empty
    };
  };
  
  // Start building from the root
  console.log(`Building tree with root: ${rootId}, max depth: ${maxDepth || "unlimited"}`);
  const result = buildNode(root);
  console.log(`Tree built with ${globalProcessed.size} unique members, ${circularRefs.size} circular references`);
  
  // Additional logging to help debug tree construction
  if (result) {
    const countNodes = (node) => {
      if (!node) return 0;
      let count = 1; // Count this node
      if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
          count += countNodes(child);
        });
      }
      return count;
    };
    const totalNodes = countNodes(result);
    console.log(`Tree contains ${totalNodes} total nodes (including references)`);
  }
  
  return result;
};

// Custom node renderer
const CustomNodeComponent = ({ nodeDatum, onNodeClick }) => {
  // Gender-specific colors
  const genderColors = {
    male: '#4C51BF', // indigo for males
    female: '#D53F8C', // pink for females
  };
  
  // Generate a deterministic color based on the name if no gender specified
  const getNodeColor = (name, gender, depth = 0) => {
    // If gender is specified, use gender-specific color with depth variations
    if (gender && genderColors[gender]) {
      // Adjust color saturation based on depth to visually distinguish generations
      const baseColor = genderColors[gender];
      
      // For very deep nodes, add a slight variation to help distinguish generations
      if (depth > 5) {
        // Convert hex to RGB to adjust lightness
        const r = parseInt(baseColor.slice(1, 3), 16);
        const g = parseInt(baseColor.slice(3, 5), 16);
        const b = parseInt(baseColor.slice(5, 7), 16);
        
        // Make deeper nodes slightly lighter (max depth of 10 considered)
        const factor = 1 + (Math.min(depth, 10) - 5) * 0.06;
        
        return `rgba(${r}, ${g}, ${b}, ${0.95 - (depth * 0.02)})`;
      }
      
      return baseColor;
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
  const depth = nodeDatum.attributes?.depth || 0;
  const nodeColor = getNodeColor(nodeDatum.name, gender, depth);
  const hasImage = nodeDatum.attributes?.avatarUrl;
  
  // Adjust node appearance based on depth - larger nodes with better visibility
  const nodeRadius = depth > 4 ? Math.max(22 - (depth - 4), 18) : 22; // Larger nodes throughout the tree
  const strokeWidth = depth > 4 ? Math.max(1.8 - (depth - 4) * 0.1, 1.2) : 1.8;
  const strokeColor = depth > 3 ? (depth % 2 === 0 ? "#f0f0f0" : "white") : "white";
  
  return (
    <g onClick={() => onNodeClick(nodeDatum.id)}>
      {/* Drop shadow filter */}
      <defs>
        <filter id={`shadow-${nodeDatum.id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation={3 - Math.min(depth * 0.3, 2)} floodColor="rgba(0,0,0,0.25)" />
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
              height={nodeRadius * 2} 
              width={nodeRadius * 2} 
              xlinkHref={nodeDatum.attributes.avatarUrl}
              preserveAspectRatio="xMidYMid slice"
            />
          </pattern>
        )}
      </defs>
      
      {/* Circle with image or color */}
      <circle 
        r={nodeRadius} 
        fill={hasImage ? `url(#image-${nodeDatum.id})` : nodeColor} 
        style={{ filter: `url(#shadow-${nodeDatum.id})` }}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      
      {/* Depth indicator for deeper levels */}
      {depth > 5 && (
        <circle
          r={nodeRadius + 4}
          fill="none"
          stroke={depth % 2 === 0 ? "rgba(93, 105, 219, 0.3)" : "rgba(213, 63, 140, 0.3)"}
          strokeWidth="1"
          strokeDasharray={depth > 7 ? "2,2" : ""}
        />
      )}
      
      {/* Initial letter in the circle (only if no image) */}
      {!hasImage && (
        <text 
          textAnchor="middle" 
          fill="white" 
          dy=".3em"
          style={{ 
            fontSize: '16px', 
            fontWeight: '500', /* Reduced weight but keeping it slightly bold for visibility */
            fontFamily: "'Poppins', 'Segoe UI', sans-serif"
          }}
        >
          {nameInitial}
        </text>
      )}
      
      {/* Gender icon - adjusted position for larger nodes */}
      <g transform={`translate(${nodeRadius + 5}, -${nodeRadius - 1})`}>
        <circle
          r={depth > 4 ? Math.max(8 - (depth - 4) * 0.5, 6) : 8}
          fill={nodeDatum.attributes?.gender === 'female' ? '#D53F8C' : '#4C51BF'}
          stroke={strokeColor}
          strokeWidth="1"
          opacity={depth > 6 ? 0.9 : 1}
        />
        <text
          textAnchor="middle"
          fill="white"
          dy=".3em"
          style={{ 
            fontSize: depth > 4 ? `${Math.max(9 - (depth - 4) * 0.5, 7)}px` : '9px', 
            fontWeight: '600' /* Reduced from bold but keeping it reasonably visible */
          }}
        >
          {nodeDatum.attributes?.gender === 'female' ? '♀' : '♂'}
        </text>
      </g>
      
      {/* Name text with background for better readability */}
      <g>
        {/* Background rectangle for better text readability */}
        <rect
          x={nodeRadius + 6}
          y={-11}
          width={nodeDatum.name.length * (depth > 4 ? 7 : 8) + 5} /* Wider for larger font and nodes with extra padding */
          height={22} /* Keep height the same for text */
          rx={5}
          ry={5}
          fill="rgba(255,255,255,0.95)" /* More opaque background for better readability */
          stroke="rgba(0,0,0,0.1)"
          strokeWidth={0.5}
        />
        <text 
          fill={depth > 5 ? "#1A202C" : "#000000"} 
          x={nodeRadius + 12} /* Adjusted for larger nodes */
          y="0" 
          style={{ 
            fontSize: depth > 4 ? `${Math.max(14 - (depth - 4) * 0.5, 12)}px` : '14px', /* Kept same size */
            fontWeight: '400', /* Further reduced weight for lighter appearance */
            fontFamily: "'Poppins', 'Segoe UI', sans-serif" /* Changed to match body font */
          }}
        >
          {nodeDatum.name}
        </text>
      </g>
      
      {/* Birth-death years with background */}
      <g>
        <rect
          x={nodeRadius + 6}
          y={7} /* Further reduced vertical spacing */
          width={80} /* Slightly wider for larger nodes */
          height={16} /* Keep same height */
          rx={4}
          ry={4}
          fill="rgba(255,255,255,0.95)" /* More opaque for better readability */
          stroke="rgba(0,0,0,0.08)"
          strokeWidth={0.5}
        />
        <text 
          fill="#4A5568" 
          x={nodeRadius + 12} /* Adjusted for larger nodes */
          y={16} /* Further reduced vertical spacing */
          style={{ 
            fontSize: depth > 4 ? `${Math.max(10 - (depth - 4) * 0.5, 8)}px` : '10px',
            fontWeight: '400', /* Lighter weight for better readability */
            fontFamily: "'Poppins', 'Segoe UI', sans-serif", /* Match body font */
            opacity: depth > 6 ? 0.9 : 1
          }}
        >
          {nodeDatum.attributes?.birth} - {nodeDatum.attributes?.death}
        </text>
      </g>
      
      {/* Indicator for nodes with hidden children (due to depth limit) */}
      {nodeDatum.attributes?.hasHiddenChildren && (
        <g transform={`translate(${nodeRadius * 1.5}, ${nodeRadius * 1.2})`}>
          <circle r="6" fill="#FCD34D" stroke="#F59E0B" strokeWidth="1" />
          <text
            textAnchor="middle"
            fill="#7C2D12"
            dy=".3em"
            style={{ 
              fontSize: '9px', 
              fontWeight: 'bold' 
            }}
          >
            +
          </text>
        </g>
      )}
      
      {/* Circular reference indicator */}
      {nodeDatum.attributes?.isCircularRef && (
        <g transform={`translate(0, -${nodeRadius * 1.2})`}>
          <circle r="7" fill="#F87171" stroke="#DC2626" strokeWidth="1" />
          <text
            textAnchor="middle"
            fill="white"
            dy=".3em"
            style={{ 
              fontSize: '8px', 
              fontWeight: 'bold' 
            }}
          >
            ↩
          </text>
        </g>
      )}
      
      {/* Reference node indicator */}
      {nodeDatum.attributes?.isReference && (
        <g transform={`translate(0, -${nodeRadius * 1.2})`}>
          <circle r="7" fill="#60A5FA" stroke="#2563EB" strokeWidth="1" />
          <text
            textAnchor="middle"
            fill="white"
            dy=".3em"
            style={{ 
              fontSize: '8px', 
              fontWeight: 'bold' 
            }}
          >
            →
          </text>
        </g>
      )}
    </g>
  );
};

const FamilyTree = ({ members }) => {
  const navigate = useNavigate();
  const [selectedRoot, setSelectedRoot] = useState(members.length > 0 ? members[0].id : null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [zoom, setZoom] = useState(1.4); // Higher default zoom level for larger nodes with shorter edges
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [treeDepth, setTreeDepth] = useState(0); // 0 means unlimited depth
  const [showDepthControl, setShowDepthControl] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [helpDismissing, setHelpDismissing] = useState(false);
  const [filters, setFilters] = useState({
    gender: 'all',
    livingStatus: 'all',
    minAge: 0,
    maxAge: 120,
    minBirthYear: 1900,
    maxBirthYear: 2025
  });
  const containerRef = useRef(null);
  const treeRef = useRef(null);
  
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
  
  // Force tree to expand properly on initial render and when selectedRoot changes
  useEffect(() => {
    if (treeRef.current && selectedRoot) {
      console.log("Initial tree setup for root:", selectedRoot);
      
      // Reset the tree state to ensure proper rendering
      setTimeout(() => {
        if (treeRef.current) {
          treeRef.current.setState({ 
            isInitialized: true,
            initialDepth: treeDepth > 0 ? treeDepth : 999, // Show all when treeDepth=0
            shouldCollapseNeighborNodes: false,
            expandedNodes: new Set() // Clear any collapsed state
          });
        }
      }, 300);
    }
  }, [selectedRoot, treeDepth]);
  
  // Auto-hide help overlay after delay
  useEffect(() => {
    if (showHelp) {
      const timer = setTimeout(() => {
        setHelpDismissing(true);
        setTimeout(() => setShowHelp(false), 1500);
      }, 10000); // Auto-hide after 10 seconds
      
      return () => clearTimeout(timer);
    }
  }, [showHelp]);
  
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
  
  // Toggle depth control panel
  const toggleDepthControl = () => {
    setShowDepthControl(!showDepthControl);
  };
  
  // Handle tree depth change
  const handleDepthChange = (depth) => {
    const depthValue = parseInt(depth);
    setTreeDepth(depthValue);
    
    console.log(`Changing tree depth to: ${depthValue === 0 ? "All" : depthValue} generations`);
    
    // Force complete tree rebuild by resetting the tree data
    // This is a more reliable way to update depth than just updating the component state
    if (treeRef.current) {
      // Reset zoom and position for better view of the new depth
      setZoom(1);
      setTranslate({ x: dimensions.width / 2, y: 80 });
      
      // Reset the tree completely to force full re-render with new depth
      treeRef.current.setState({ isInitialized: false }, () => {
        setTimeout(() => {
          treeRef.current.setState({ 
            isInitialized: true,
            initialDepth: depthValue === 0 ? 999 : depthValue, // Show all nodes when depth=0
            shouldCollapseNeighborNodes: false
          });
          
          // Add a second delay and another re-render to ensure proper expansion
          setTimeout(() => {
            // Double-check the expansion status
            if (depthValue === 0 && treeRef.current) {
              treeRef.current.setState({
                expandedNodes: new Set() // Clear any node collapse state
              }, () => {
                console.log("Tree expanded to show all generations");
              });
            }
          }, 100);
        }, 50);
      });
    }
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
    // Dismiss help overlay on node click
    if (showHelp && !helpDismissing) {
      setHelpDismissing(true);
      // Hide completely after animation
      setTimeout(() => setShowHelp(false), 1500);
    }
    
    navigate(`/member/${nodeId}`);
  }, [navigate, showHelp, helpDismissing]);
  
  // Reset the tree view to default settings
  const resetTreeView = useCallback(() => {
    // Use a lower zoom level to ensure the entire tree is visible
    setZoom(1.0); 
    // Position the tree center at the center of the view, with more space at the top
    setTranslate({ x: dimensions.width / 2, y: 100 }); 
    // Show all generations
    setTreeDepth(0);
    
    // Force tree re-render after brief delay
    if (treeRef.current) {
      treeRef.current.setState({ isInitialized: false }, () => {
        setTimeout(() => {
          treeRef.current.setState({ 
            isInitialized: true,
            initialDepth: 999 // Show all generations
          });
        }, 50);
      });
    }
  }, [dimensions.width]);
  
  // Transform members data into tree structure
  const treeData = selectedRoot ? buildTreeData(filteredMembers, selectedRoot, new Set(), treeDepth) : null;
  
  // Find oldest members with no parents as potential roots
  const potentialRoots = filteredMembers
    .filter(m => !m.parents || m.parents.length === 0)
    .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate));
    
  // If no potential roots found due to filtering, include all members as possible roots
  const allRoots = potentialRoots.length > 0 ? potentialRoots : filteredMembers.sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate));
  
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
            style={{ width: '250px' }}
          >
            {allRoots.map(member => (
              <option key={member.id} value={member.id}>
                {member.name} ({new Date(member.birthDate).getFullYear()})
                {!member.parents || member.parents.length === 0 ? ' ★' : ''}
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
                className={`btn btn-sm btn-outline-warning me-2`}
                onClick={toggleDepthControl}
              >
                <i className="fas fa-sitemap me-1"></i>
                {showDepthControl ? 'Hide Depth Controls' : 'Show Depth Controls'}
              </button>
              <button
                className="btn btn-sm btn-warning me-2"
                onClick={resetTreeView}
                title="Reset tree view and show all generations"
              >
                <i className="fas fa-sync-alt me-1"></i>
                Reset Tree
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
          
          {/* Always show depth control in a more compact form */}
          <div className={`depth-panel mt-3 p-3 border rounded ${showDepthControl ? 'bg-warning bg-opacity-10' : 'bg-light'} shadow-sm`}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="mb-0">
                <i className="fas fa-sitemap me-2"></i>
                Tree Depth Control
                <span className="badge bg-primary ms-2">{treeDepth === 0 ? 'All Generations' : `${treeDepth} Generation${treeDepth > 1 ? 's' : ''}`}</span>
              </h6>
              
              <button 
                className="btn btn-sm btn-outline-secondary" 
                onClick={toggleDepthControl}
                title={showDepthControl ? "Hide detailed controls" : "Show detailed controls"}
              >
                <i className={`fas fa-chevron-${showDepthControl ? 'up' : 'down'}`}></i>
              </button>
            </div>
            
            {/* Quick depth buttons always visible */}
            <div className="btn-group btn-group-sm w-100 mb-2">
              <button 
                className={`btn ${treeDepth === 0 ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => handleDepthChange(0)}
                title="Show all generations"
              >
                All
              </button>
              {[1, 2, 3, 4, 5].map(d => (
                <button 
                  key={d}
                  className={`btn ${treeDepth === d ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => handleDepthChange(d)}
                  title={`Show ${d} generation${d > 1 ? 's' : ''}`}
                >
                  {d}
                </button>
              ))}
            </div>
            
            {/* Expanded controls */}
            {showDepthControl && (
              <div className="row g-3 mt-1">
                <div className="col-md-6">
                  <label className="form-label">Custom Depth</label>
                  <select 
                    className="form-select form-select-sm"
                    value={treeDepth}
                    onChange={(e) => handleDepthChange(e.target.value)}
                  >
                    <option value="0">Show All Generations</option>
                    {[...Array(10)].map((_, i) => (
                      <option key={i+1} value={i+1}>
                        {i+1} Generation{i > 0 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <div className="alert alert-info p-2 mb-0 small">
                    <i className="fas fa-info-circle me-1"></i>
                    <strong>Tip:</strong> Use "All" for complete tree or lower numbers for better performance with large families.
                  </div>
                </div>
              </div>
            )}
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
              {/* Depth indicator */}
              <div className="depth-indicator">
                <i className="fas fa-sitemap me-1"></i>
                {treeDepth > 0 ? `${treeDepth} Generations` : 'All Generations'}
                <span className="badge bg-light text-dark ms-2" style={{fontSize: '10px'}}>
                  {filteredMembers.length} members
                </span>
                <span className="badge bg-info ms-2" style={{fontSize: '10px'}}>
                  <i className="fas fa-search me-1"></i> Zoom & Pan to explore
                </span>
              </div>
              
              {/* Help message that fades out on interaction */}
              {showHelp && (
                <div 
                  className={`help-overlay ${helpDismissing ? 'hide' : ''}`}
                  onClick={() => setHelpDismissing(true)}
                >
                  <h5><i className="fas fa-info-circle text-primary me-2"></i>Showing Full Family Tree</h5>
                  <p className="mb-0 small">
                    Use mouse wheel to zoom in/out<br />
                    Click and drag to pan the view<br />
                    Use depth controls to limit generations
                  </p>
                  <div className="mt-2 small text-muted">Click anywhere to dismiss</div>
                </div>
              )}
              
              {/* Tree navigation controls */}
              <div className="tree-nav-controls">
                <button
                  className="btn btn-sm btn-light mb-1 d-block"
                  onClick={() => setTranslate(prev => ({ x: prev.x, y: prev.y + 100 }))}
                  title="Pan Up"
                >
                  <i className="fas fa-arrow-up"></i>
                </button>
                
                <div className="d-flex mb-1">
                  <button
                    className="btn btn-sm btn-light me-1"
                    onClick={() => setTranslate(prev => ({ x: prev.x - 100, y: prev.y }))}
                    title="Pan Left"
                  >
                    <i className="fas fa-arrow-left"></i>
                  </button>
                  <button
                    className="btn btn-sm btn-light"
                    onClick={() => setTranslate(prev => ({ x: prev.x + 100, y: prev.y }))}
                    title="Pan Right"
                  >
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                
                <button
                  className="btn btn-sm btn-light mb-1 d-block"
                  onClick={() => setTranslate(prev => ({ x: prev.x, y: prev.y - 100 }))}
                  title="Pan Down"
                >
                  <i className="fas fa-arrow-down"></i>
                </button>
                
                <button
                  className="btn btn-sm btn-light mb-1 d-block"
                  onClick={resetTreeView}
                  title="Reset View"
                >
                  <i className="fas fa-home"></i>
                </button>
              </div>
              
              <Tree
                ref={treeRef}
                data={treeData}
                orientation="vertical"
                pathFunc="step"
                translate={translate}
                nodeSize={{ x: 230, y: 85 }} // Wider nodes, further reduced vertical height for shorter edges
                separation={{ siblings: 1.3, nonSiblings: 1.6 }} // Adjusted horizontal spacing
                initialDepth={treeDepth > 0 ? treeDepth : 999} // Show unlimited depth when treeDepth=0
                depthFactor={160} // Further reduced vertical spacing for more compact tree
                renderCustomNodeElement={(rd3tProps) => (
                  <CustomNodeComponent 
                    {...rd3tProps} 
                    onNodeClick={handleNodeClick}
                  />
                )}
                zoom={zoom}
                scaleExtent={{ min: 0.01, max: 10 }} // Wider zoom range for very large trees
                enableLegacyTransitions={false} // Disable legacy transitions for better rendering
                shouldCollapseNeighborNodes={false} // Don't collapse neighboring nodes
                collapsible={false} // Disable default collapsing behavior
                zoomable={true} // Ensure zooming is enabled
                draggable={true} // Ensure dragging is enabled
                pathClassFunc={() => 'custom-link'}
                transitionDuration={300} // Faster transitions for better responsiveness
                hasInteractiveNodes={true} // Enable node interactivity
                centeringTransitionDuration={200} // Faster centering
                onUpdate={(state) => {
                  // Keep track of zoom and translate for persistence
                  if (state.zoom !== zoom) {
                    setZoom(state.zoom);
                    
                    // Dismiss help overlay on user interaction
                    if (showHelp && !helpDismissing) {
                      setHelpDismissing(true);
                      // Hide completely after animation
                      setTimeout(() => setShowHelp(false), 1500);
                    }
                  }
                  if (state.translate) {
                    setTranslate(state.translate);
                  }
                }}
                onNodeClick={(nodeData, evt) => {
                  // Prevent default node click behavior to avoid unexpected collapsing
                  evt.stopPropagation();
                  // Use our custom handler
                  handleNodeClick(nodeData.id);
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
