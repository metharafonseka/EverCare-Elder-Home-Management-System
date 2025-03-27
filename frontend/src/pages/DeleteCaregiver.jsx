import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './DeleteCaregiver.module.css';

const DeleteCaregiver = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [filteredCaregivers, setFilteredCaregivers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showSuccess, setShowSuccess] = useState('');
  const [showError, setShowError] = useState('');

  useEffect(() => {
    fetchCaregivers();
  }, []);

  const fetchCaregivers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/caregivers');
      setCaregivers(res.data);
      setFilteredCaregivers(res.data);
    } catch (err) {
      console.error('Error fetching caregivers:', err);
      setShowError('Failed to fetch caregivers');
      setShowSuccess('');
      setTimeout(() => setShowError(''), 3000);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filtered = caregivers.filter(
      (caregiver) =>
        caregiver.name.toLowerCase().includes(term) ||
        caregiver.email.toLowerCase().includes(term) ||
        caregiver.caregiverId.toString().includes(term)
    );
    setFilteredCaregivers(filtered);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this caregiver?')) {
      try {
        await axios.delete(`http://localhost:5000/api/caregivers/${id}`);
        setCaregivers(caregivers.filter((caregiver) => caregiver._id !== id));
        setFilteredCaregivers(
          filteredCaregivers.filter((caregiver) => caregiver._id !== id)
        );
        setShowSuccess('Caregiver deleted successfully');
        setShowError('');
        setTimeout(() => setShowSuccess(''), 3000);
      } catch (err) {
        console.error('Error deleting caregiver:', err);
        setShowError('Failed to delete caregiver');
        setShowSuccess('');
        setTimeout(() => setShowError(''), 3000);
      }
    }
  };

  const handleEdit = (caregiver) => {
    setEditingId(caregiver._id);
    setEditData({ ...caregiver });
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:5000/api/caregivers/${editingId}`, editData);
      setCaregivers(
        caregivers.map((caregiver) =>
          caregiver._id === editingId ? editData : caregiver
        )
      );
      setFilteredCaregivers(
        filteredCaregivers.map((caregiver) =>
          caregiver._id === editingId ? editData : caregiver
        )
      );
      setEditingId(null);
      setShowSuccess('Caregiver updated successfully');
      setShowError('');
      setTimeout(() => setShowSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating caregiver:', err);
      setShowError('Failed to update caregiver');
      setShowSuccess('');
      setTimeout(() => setShowError(''), 3000);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.innerContainer}>
        {/* Notification Messages */}
        {showSuccess && (
          <div className={styles.notificationSuccess}>
            <span>{showSuccess}</span>
            <button
              onClick={() => setShowSuccess('')}
              className={styles.closeButton}
            >
              ✕
            </button>
          </div>
        )}
        {showError && (
          <div className={styles.notificationError}>
            <span>{showError}</span>
            <button
              onClick={() => setShowError('')}
              className={styles.closeButton}
            >
              ✕
            </button>
          </div>
        )}

        <h2 className={styles.title}>Manage Caregivers</h2>

        {/* Search Input */}
        <div className={styles.searchWrapper}>
          <input
            type="text"
            placeholder="Search by Name, Email, or Caregiver ID..."
            value={searchTerm}
            onChange={handleSearch}
            className={styles.searchInput}
          />
          <i className="fas fa-search"></i>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Caregiver ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Phone Number</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Arrival Date</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCaregivers.map((caregiver) => (
                <tr key={caregiver._id}>
                  {editingId === caregiver._id ? (
                    <>
                      <td>{caregiver.caregiverId}</td>
                      <td>
                        <input
                          type="text"
                          name="name"
                          value={editData.name}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          name="age"
                          value={editData.age}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="phoneNumber"
                          value={editData.phoneNumber}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="email"
                          name="email"
                          value={editData.email}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="gender"
                          value={editData.gender}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="date"
                          name="arrivalDate"
                          value={editData.arrivalDate}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="address"
                          value={editData.address}
                          onChange={handleChange}
                          className={styles.input}
                        />
                      </td>
                      <td>
                        <button
                          className={styles.saveButton}
                          onClick={handleUpdate}
                        >
                          <i className="fas fa-save"></i> Save
                        </button>
                        <button
                          className={styles.cancelButton}
                          onClick={() => setEditingId(null)}
                        >
                          <i className="fas fa-times"></i> Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{caregiver.caregiverId}</td>
                      <td>{caregiver.name}</td>
                      <td>{caregiver.age}</td>
                      <td>{caregiver.phoneNumber}</td>
                      <td>{caregiver.email}</td>
                      <td>{caregiver.gender}</td>
                      <td>
                        {new Date(caregiver.arrivalDate).toLocaleDateString()}
                      </td>
                      <td>{caregiver.address}</td>
                      <td>
                        <button
                          className={styles.editButton}
                          onClick={() => handleEdit(caregiver)}
                        >
                          <i className="fas fa-edit"></i> Edit
                        </button>
                        <button
                          className={styles.deleteButton}
                          onClick={() => handleDelete(caregiver._id)}
                        >
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DeleteCaregiver;