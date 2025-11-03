
import React from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/router';
import Head from 'next/head';


export default function AddSchool() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const router = useRouter();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('address', data.address);
      formData.append('city', data.city);
      formData.append('state', data.state || '');
      formData.append('contact', data.contact || '');
      formData.append('email_id', data.email_id || '');
      if (data.image && data.image[0]) {
        formData.append('image', data.image[0]);
      }

      const res = await fetch('/api/schools', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        alert('School added successfully');
        router.push('/showSchools');
      } else {
        const err = await res.json();
        alert('Error: ' + (err.error || 'unknown'));
      }
    } catch (e) {
      console.error(e);
      alert('Submit failed');
    }
  };

  return (
    <>
      <Head>
        <title>Add School</title>
      </Head>
      <main className="container">
        <h1 className="title">Add School</h1>
        <form className="form" onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
          <label>
            School Name *
            <input {...register('name', { required: 'Name is required' })} />
            {errors.name && <small className="error">{errors.name.message}</small>}
          </label>

          <label>
            Address *
            <textarea {...register('address', { required: 'Address required' })} />
            {errors.address && <small className="error">{errors.address.message}</small>}
          </label>

          <label>
            City *
            <input {...register('city', { required: 'City required' })} />
            {errors.city && <small className="error">{errors.city.message}</small>}
          </label>

          <label>
            State
            <input {...register('state')} />
          </label>

          <label>
            Contact (10 digits)
            <input {...register('contact', {
              pattern: { value: /^[0-9]{10}$/, message: 'Contact must be 10 digits' }
            })} />
            {errors.contact && <small className="error">{errors.contact.message}</small>}
          </label>

          <label>
            Email
            <input {...register('email_id', {
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' }
            })} />
            {errors.email_id && <small className="error">{errors.email_id.message}</small>}
          </label>

          <label>
            School Image (optional) — max 5MB
            <input type="file" accept="image/*" {...register('image')} />
          </label>

          <button type="submit" disabled={isSubmitting} className="btn">
            {isSubmitting ? 'Submitting...' : 'Add School'}
          </button>
        </form>
      </main>
    </>
  );
}
