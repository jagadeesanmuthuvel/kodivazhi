import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Container, Navbar, Nav } from 'react-bootstrap';

import MemberList from './components/MemberList';
import MemberDetail from './components/MemberDetail';
import MemberForm from './components/MemberForm';
import FamilyTree from './components/FamilyTree';
import DebugInfo from './DebugInfo';

// Import initial data
import initialFamilyData from './data/family.json';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  const [members, setMembers] = useState([]);
  
  // Load data from localStorage or use initial data
  useEffect(() => {
    const savedData = localStorage.getItem('familyData');
    if (savedData) {
      try {
        setMembers(JSON.parse(savedData));
      } catch (error) {
        console.error('Error parsing saved family data:', error);
        setMembers(initialFamilyData);
      }
    } else {
      setMembers(initialFamilyData);
    }
  }, []);
  
  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (members.length > 0) {
      localStorage.setItem('familyData', JSON.stringify(members));
    }
  }, [members]);
  
  // Add a new member
  const handleAddMember = (newMember) => {
    setMembers([...members, newMember]);
  };
  
  // Update an existing member
  const handleUpdateMember = (id, updatedMember) => {
    setMembers(members.map(member => 
      member.id === id ? { ...updatedMember, id } : member
    ));
  };
  
  // Delete a member
  const handleDeleteMember = (id) => {
    // Remove references to the deleted member from other members
    const updatedMembers = members.map(member => ({
      ...member,
      parents: member.parents.filter(parentId => parentId !== id),
      children: member.children.filter(childId => childId !== id)
    }));
    
    // Remove the member
    setMembers(updatedMembers.filter(member => member.id !== id));
  };
  
  // Export family data as JSON
  const handleExportData = () => {
    const dataStr = JSON.stringify(members, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'family-data.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  // Import family data from JSON file
  const handleImportData = (event) => {
    const fileReader = new FileReader();
    fileReader.readAsText(event.target.files[0], "UTF-8");
    fileReader.onload = e => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (Array.isArray(importedData)) {
          setMembers(importedData);
          alert('Family data imported successfully!');
        } else {
          alert('Invalid data format. Expected an array of family members.');
        }
      } catch (error) {
        console.error('Error importing family data:', error);
        alert('Error importing family data. Please check the file format.');
      }
    };
  };

  return (
    <Router basename={process.env.PUBLIC_URL}>
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand as={Link} to="/">Family Tree App</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">Members</Nav.Link>
              <Nav.Link as={Link} to="/tree">Tree View</Nav.Link>
              <Nav.Link as={Link} to="/add">Add Member</Nav.Link>
            </Nav>
            <Nav>
              <Nav.Link onClick={handleExportData}>Export Data</Nav.Link>
              <Nav.Link as="label" htmlFor="import-file">Import Data</Nav.Link>
              <input
                type="file"
                id="import-file"
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleImportData}
              />
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Routes>
        <Route 
          path="/" 
          element={<MemberList members={members} onDelete={handleDeleteMember} />} 
        />
        <Route 
          path="/tree" 
          element={<FamilyTree members={members} />} 
        />
        <Route 
          path="/member/:id" 
          element={<MemberDetail members={members} onDelete={handleDeleteMember} />} 
        />
        <Route 
          path="/add" 
          element={<MemberForm members={members} onSave={handleAddMember} />} 
        />
        <Route 
          path="/edit/:id" 
          element={<MemberForm members={members} onUpdate={handleUpdateMember} />} 
        />
      </Routes>
      
      {/* Include debug information panel in development */}
      {process.env.NODE_ENV === 'development' && <DebugInfo appState={members} />}
    </Router>
  );
}

export default App;
