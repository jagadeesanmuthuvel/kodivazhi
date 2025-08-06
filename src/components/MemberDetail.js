import React from 'react';
import { Container, Row, Col, Card, ListGroup, Button } from 'react-bootstrap';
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
  
  return (
    <Container className="py-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>{member.name}</h1>
            <div>
              <Link to="/" className="btn btn-outline-secondary me-2">Back</Link>
              <Link to={`/edit/${member.id}`} className="btn btn-primary me-2">Edit</Link>
              <Button variant="danger" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
          
          <Row>
            <Col md={4} className="mb-4">
              <img 
                src={member.avatarUrl} 
                alt={member.name} 
                className="img-fluid rounded"
                style={{ maxHeight: '300px', width: '100%', objectFit: 'cover' }}
              />
            </Col>
            
            <Col md={8}>
              <Card>
                <Card.Header>
                  <h3>Details</h3>
                </Card.Header>
                <ListGroup variant="flush">
                  <ListGroup.Item>
                    <strong>Birth Date:</strong> {birthDate}
                  </ListGroup.Item>
                  <ListGroup.Item>
                    <strong>Death Date:</strong> {deathDate}
                  </ListGroup.Item>
                </ListGroup>
              </Card>
              
              <Card className="mt-4">
                <Card.Header>
                  <h3>Parents</h3>
                </Card.Header>
                <ListGroup variant="flush">
                  {parents.length === 0 ? (
                    <ListGroup.Item>No parents recorded</ListGroup.Item>
                  ) : (
                    parents.map(parent => (
                      <ListGroup.Item key={parent.id}>
                        <Link to={`/member/${parent.id}`}>{parent.name}</Link>
                      </ListGroup.Item>
                    ))
                  )}
                </ListGroup>
              </Card>
              
              <Card className="mt-4">
                <Card.Header>
                  <h3>Children</h3>
                </Card.Header>
                <ListGroup variant="flush">
                  {children.length === 0 ? (
                    <ListGroup.Item>No children recorded</ListGroup.Item>
                  ) : (
                    children.map(child => (
                      <ListGroup.Item key={child.id}>
                        <Link to={`/member/${child.id}`}>{child.name}</Link>
                      </ListGroup.Item>
                    ))
                  )}
                </ListGroup>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default MemberDetail;
