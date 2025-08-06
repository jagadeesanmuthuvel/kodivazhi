import React from 'react';
import { Container, Row, Col, Card, ListGroup, Button, Badge } from 'react-bootstrap';
import { Link, useParams, useNavigate } from 'react-router-dom';

const MemberDetail = ({ members, onDelete }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const member = members.find(m => m.id === id);
  
  if (!member) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <h2>Member not found</h2>
          <Link to="/" className="btn btn-primary mt-3">Back to List</Link>
        </div>
      </Container>
    );
  }
  
  const parents = member.parents.map(parentId => 
    members.find(m => m.id === parentId)
  ).filter(Boolean);
  
  const children = member.children.map(childId => 
    members.find(m => m.id === childId)
  ).filter(Boolean);
  
  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${member.name}?`)) {
      onDelete(member.id);
      navigate('/');
    }
  };
  
  const birthDate = new Date(member.birthDate).toLocaleDateString();
  const deathDate = member.deathDate 
    ? new Date(member.deathDate).toLocaleDateString() 
    : 'Present';
  
  // Calculate age (current or at death)
  const calculateAge = () => {
    const birthDate = new Date(member.birthDate);
    const endDate = member.deathDate ? new Date(member.deathDate) : new Date();
    let age = endDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = endDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };
  
  // Default placeholder image if no avatar is available
  const avatarUrl = member.avatarUrl || 'https://via.placeholder.com/150?text=' + member.name.charAt(0);

  return (
    <Container className="py-4">
      <Link to="/" className="btn btn-link text-muted mb-3">
        <i className="fas fa-arrow-left me-1"></i> Back to Members
      </Link>
      
      <div className="member-detail-header">
        <Row className="align-items-center">
          <Col md={2} className="text-center text-md-start mb-3 mb-md-0">
            <img 
              src={avatarUrl} 
              alt={member.name} 
              className="member-detail-avatar"
            />
          </Col>
          <Col md={8}>
            <h1 className="fw-bold mb-2">
              {member.name}
              <Badge 
                bg="light" 
                text="dark"
                className="ms-2 fs-6"
              >
                <i className={`fas fa-${member.gender === 'male' ? 'mars' : 'venus'} me-1`}></i>
                {member.gender === 'male' ? 'Male' : 'Female'}
              </Badge>
            </h1>
            <p className="mb-1 opacity-75">
              <i className="far fa-calendar-alt me-2"></i>
              {birthDate} to {deathDate} • {calculateAge()} years
            </p>
            {member.birthPlace && (
              <p className="mb-0 opacity-75">
                <i className="fas fa-map-marker-alt me-2"></i>
                Born in {member.birthPlace}
              </p>
            )}
          </Col>
          <Col md={2} className="text-center text-md-end mt-3 mt-md-0">
            <div className="d-flex flex-md-column flex-row justify-content-center justify-content-md-end">
              <Link to={`/edit/${member.id}`} className="btn btn-light me-2 me-md-0 mb-md-2">
                <i className="fas fa-edit me-md-1"></i>
                <span className="d-none d-md-inline">Edit</span>
              </Link>
              <Button variant="danger" onClick={handleDelete}>
                <i className="fas fa-trash-alt me-md-1"></i>
                <span className="d-none d-md-inline">Delete</span>
              </Button>
            </div>
          </Col>
        </Row>
      </div>
      
      <Row className="mt-4">
        <Col lg={4} className="mb-4">
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h4 className="mb-3 fw-bold">
                <i className="fas fa-info-circle me-2" style={{ color: '#5D69DB' }}></i>
                Personal Information
              </h4>
              
              <div className="mb-3">
                <p className="text-muted mb-1">Gender</p>
                <p className="fw-medium">
                  <i className={`fas fa-${member.gender === 'female' ? 'venus' : 'mars'} me-2`} 
                     style={{ color: member.gender === 'female' ? '#D53F8C' : '#5D69DB' }}></i>
                  {member.gender === 'female' ? 'Female' : 'Male'}
                </p>
              </div>
              
              <div className="mb-3">
                <p className="text-muted mb-1">Date of Birth</p>
                <p className="fw-medium">{birthDate}</p>
              </div>
              
              <div className="mb-3">
                <p className="text-muted mb-1">Date of Death</p>
                <p className="fw-medium">{deathDate}</p>
              </div>
              
              {member.birthPlace && (
                <div className="mb-3">
                  <p className="text-muted mb-1">Birth Place</p>
                  <p className="fw-medium">{member.birthPlace}</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={8}>
          <Row>
            <Col md={6} className="mb-4">
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body>
                  <h4 className="mb-3 fw-bold">
                    <i className="fas fa-users me-2" style={{ color: '#38B2AC' }}></i>
                    Parents
                    <Badge bg="light" text="dark" pill className="ms-2">
                      {parents.length}
                    </Badge>
                  </h4>
                  
                  {parents.length === 0 ? (
                    <p className="text-muted">No parents recorded</p>
                  ) : (
                    <ListGroup variant="flush">
                      {parents.map(parent => (
                        <ListGroup.Item key={parent.id} className="px-0 py-2 border-bottom">
                          <Link to={`/member/${parent.id}`} className="d-flex align-items-center text-decoration-none">
                            <div className="me-2" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ color: '#5D69DB', fontWeight: 'bold' }}>{parent.name.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="mb-0 text-primary fw-medium">{parent.name}</p>
                              <small className="text-muted">
                                {new Date(parent.birthDate).getFullYear()} - {parent.deathDate ? new Date(parent.deathDate).getFullYear() : 'Present'}
                              </small>
                            </div>
                          </Link>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6} className="mb-4">
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body>
                  <h4 className="mb-3 fw-bold">
                    <i className="fas fa-child me-2" style={{ color: '#D53F8C' }}></i>
                    Children
                    <Badge bg="light" text="dark" pill className="ms-2">
                      {children.length}
                    </Badge>
                  </h4>
                  
                  {children.length === 0 ? (
                    <p className="text-muted">No children recorded</p>
                  ) : (
                    <ListGroup variant="flush">
                      {children.map(child => (
                        <ListGroup.Item key={child.id} className="px-0 py-2 border-bottom">
                          <Link to={`/member/${child.id}`} className="d-flex align-items-center text-decoration-none">
                            <div className="me-2" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ color: '#D53F8C', fontWeight: 'bold' }}>{child.name.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="mb-0 text-primary fw-medium">{child.name}</p>
                              <small className="text-muted">
                                {new Date(child.birthDate).getFullYear()} - {child.deathDate ? new Date(child.deathDate).getFullYear() : 'Present'}
                              </small>
                            </div>
                          </Link>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default MemberDetail;
