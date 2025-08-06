import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Row, Col, Card } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';

const MemberForm = ({ members, onSave, onUpdate }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    gender: 'male', // Default to male
    birthDate: '',
    deathDate: '',
    birthPlace: '',
    parents: [],
    children: [],
    avatarUrl: 'https://via.placeholder.com/150'
  });

  // Load existing member data if in edit mode
  useEffect(() => {
    if (isEdit) {
      const memberToEdit = members.find(m => m.id === id);
      if (memberToEdit) {
        setFormData({
          ...memberToEdit,
          birthDate: memberToEdit.birthDate.substring(0, 10), // Format date for input field
          deathDate: memberToEdit.deathDate ? memberToEdit.deathDate.substring(0, 10) : '',
        });
      }
    }
  }, [id, members, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleParentChange = (e) => {
    const options = e.target.options;
    const selectedParents = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selectedParents.push(options[i].value);
      }
    }
    setFormData({
      ...formData,
      parents: selectedParents
    });
  };

  const handleChildrenChange = (e) => {
    const options = e.target.options;
    const selectedChildren = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selectedChildren.push(options[i].value);
      }
    }
    setFormData({
      ...formData,
      children: selectedChildren
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.birthDate) {
      alert('Name and birth date are required!');
      return;
    }
    
    const memberData = {
      ...formData,
      deathDate: formData.deathDate || null,
    };
    
    if (isEdit) {
      onUpdate(id, memberData);
    } else {
      // Generate a unique ID for new members
      const uniqueId = `person-${Date.now()}`;
      onSave({ ...memberData, id: uniqueId });
    }
    
    navigate('/');
  };

  // Filter out current member from parent/children options to prevent circular references
  const potentialParents = members.filter(m => m.id !== id);
  const potentialChildren = members.filter(m => m.id !== id);

  return (
    <Container className="py-4">
      <Row>
        <Col>
          <h1>{isEdit ? 'Edit Family Member' : 'Add Family Member'}</h1>
          <Card>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="radio"
                      label="Male"
                      name="gender"
                      id="gender-male"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={handleChange}
                      className="me-3"
                    />
                    <Form.Check
                      inline
                      type="radio"
                      label="Female"
                      name="gender"
                      id="gender-female"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={handleChange}
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Birth Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Death Date (leave blank if living)</Form.Label>
                  <Form.Control
                    type="date"
                    name="deathDate"
                    value={formData.deathDate || ''}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Avatar URL</Form.Label>
                  <Form.Control
                    type="text"
                    name="avatarUrl"
                    value={formData.avatarUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Parents (hold Ctrl/Cmd to select multiple)</Form.Label>
                  <Form.Select 
                    multiple 
                    name="parents" 
                    value={formData.parents} 
                    onChange={handleParentChange}
                    style={{ height: '150px' }}
                  >
                    {potentialParents.map(person => (
                      <option key={person.id} value={person.id}>
                        {person.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Children (hold Ctrl/Cmd to select multiple)</Form.Label>
                  <Form.Select 
                    multiple 
                    name="children" 
                    value={formData.children} 
                    onChange={handleChildrenChange}
                    style={{ height: '150px' }}
                  >
                    {potentialChildren.map(person => (
                      <option key={person.id} value={person.id}>
                        {person.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <div className="d-flex justify-content-between">
                  <Link to="/" className="btn btn-secondary">Cancel</Link>
                  <Button variant="primary" type="submit">
                    {isEdit ? 'Update' : 'Add'} Member
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default MemberForm;
