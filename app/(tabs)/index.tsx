import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  TouchableOpacity
} from 'react-native';

export default function StudentForm() {
  const [name, setName] = useState('');
  const [mssv, setMssv] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState({
    name: 'Họ tên không được để trống',
    mssv: 'Mã sinh viên phải là số',
    email: 'Email không được để trống',
    phone: 'Số điện thoại không được để trống',
    password: 'Mật khẩu không được để trống'
  });

  const validateField = (field: string, value: string) => {
    let newErrors = { ...errors };

    if (field === 'name') {
      if (!value.trim()) newErrors.name = 'Họ tên không được để trống';
      else delete newErrors.name;
      setName(value);
    }

    if (field === 'mssv') {
      if (!/^[0-9]+$/.test(value)) newErrors.mssv = 'Mã sinh viên phải là số';
      else delete newErrors.mssv;
      setMssv(value);
    }

    if (field === 'email') {
      if (!value.trim()) newErrors.email = 'Email không được để trống';
      else if (!/\S+@\S+\.\S+/.test(value)) newErrors.email = 'Email không đúng định dạng';
      else delete newErrors.email;
      setEmail(value);
    }

    if (field === 'phone') {
      if (!value.trim()) newErrors.phone = 'Số điện thoại không được để trống';
      else if (!/^[0-9]{10}$/.test(value)) newErrors.phone = 'Số điện thoại phải đủ 10 số';
      else delete newErrors.phone;
      setPhone(value);
    }

    if (field === 'password') {
      if (!value.trim()) newErrors.password = 'Mật khẩu không được để trống';
      else delete newErrors.password;
      setPassword(value);
    }

    setErrors(newErrors);
  };

  const submitForm = () => {
    if (Object.keys(errors).length === 0) {
      alert('Thông tin hợp lệ!');
    } else {
      alert('Vui lòng nhập đúng định dạng trước khi xác nhận!');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding">
        <Text style={styles.title}>Thông tin sinh viên</Text>

        <TextInput
          style={styles.input}
          placeholder="Họ và tên"
          value={name}
          onChangeText={(val) => validateField('name', val)}
        />
        {errors.name && <Text style={styles.error}>{errors.name}</Text>}

        <TextInput
          style={styles.input}
          placeholder="Mã sinh viên"
          value={mssv}
          onChangeText={(val) => validateField('mssv', val)}
          keyboardType="numeric"
        />
        {errors.mssv && <Text style={styles.error}>{errors.mssv}</Text>}

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={(val) => validateField('email', val)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && <Text style={styles.error}>{errors.email}</Text>}

        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          value={phone}
          onChangeText={(val) => validateField('phone', val)}
          keyboardType="numeric"
        />
        {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          value={password}
          onChangeText={(val) => validateField('password', val)}
          secureTextEntry={true}
        />
        {errors.password && <Text style={styles.error}>{errors.password}</Text>}

        <TouchableOpacity style={styles.button} onPress={submitForm}>
          <Text style={styles.buttonText}>Xác nhận</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white'
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: 'blue',
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 5
  },
  error: {
    color: 'red',
    marginBottom: 10
  },
  button: {
    backgroundColor: 'blue',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  }
});
