document.addEventListener('DOMContentLoaded', function () {
    const studentId = 5;
    console.log('DOMContentLoaded 이벤트 발생 - 스크립트 시작');

    // 서버에서 과목 목록 불러오기
    fetch('http://localhost:3000/api/subjects')
        .then(response => response.json())
        .then(data => {
            const subjectSelect = document.getElementById('subject-select');
            if (subjectSelect) {
                data.forEach(subject => {
                    const option = document.createElement('option');
                    option.value = subject.subject_id;
                    option.textContent = subject.name;
                    subjectSelect.appendChild(option);
                });
            } else {
                console.error('subject-select 요소를 찾을 수 없습니다.');
            }
        })
        .catch(error => {
            console.error('Error fetching subjects:', error);
            const registrationResult = document.getElementById('registration-result');
            if (registrationResult) {
                registrationResult.textContent = '과목 목록을 불러오는 중 오류가 발생했습니다.';
            }
        });

    // 수강 신청 버튼 클릭 이벤트
    const registerButton = document.getElementById('register-button');
    if (registerButton) {
        registerButton.addEventListener('click', function () {
            const subjectId = document.getElementById('subject-select').value;
            const studentId = 5; // 예시로 학생 ID를 1로 설정 (실제 시스템에서는 로그인 정보를 사용해야 함)

            // `student_subjects` 테이블에서 이미 수강 중인지 확인
            fetch(`http://localhost:3000/api/student_subjects?student_id=${studentId}&subject_id=${subjectId}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Failed to check existing student_subjects');
                    }
                    return response.json();
                })
                .then(data => {
                    const registrationResult = document.getElementById('registration-result');
                    if (data.exists) {
                        // 이미 수강 중인 경우 메시지 출력
                        if (registrationResult) {
                            registrationResult.textContent = '이미 승인된 과목입니다.';
                        }
                        return;
                    }

                    // `student_requests` 테이블에서 중복 신청 확인
                    fetch(`http://localhost:3000/api/student_requests?student_id=${studentId}&subject_id=${subjectId}`)
                        .then(response => {
                            if (!response.ok) {
                                throw new Error('Failed to check existing student_requests');
                            }
                            return response.json();
                        })
                        .then(data => {
                            if (data.length > 0) {
                                // 이미 신청한 경우 메시지 출력
                                if (registrationResult) {
                                    registrationResult.textContent = '이미 신청한 과목입니다.';
                                }
                                return;
                            }

                            // 새로운 수강 신청 요청 전송
                            fetch('http://localhost:3000/api/student_requests', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({ student_id: studentId, subject_id: subjectId })
                            })
                                .then(response => {
                                    if (!response.ok) {
                                        throw new Error('수강 신청 중 오류가 발생했습니다.');
                                    }
                                    return response.json();
                                })
                                .then(() => {
                                    if (registrationResult) {
                                        registrationResult.textContent = '수강 신청이 완료되었습니다. 관리자의 승인을 기다려주세요.';
                                    }
                                })
                                .catch(error => {
                                    console.error('Error registering for subject:', error);
                                    if (registrationResult) {
                                        registrationResult.textContent = '수강 신청 중 오류가 발생했습니다.';
                                    }
                                });
                        })
                        .catch(error => {
                            console.error('Error checking existing registration:', error);
                            if (registrationResult) {
                                registrationResult.textContent = '기존 신청 확인 중 오류가 발생했습니다.';
                            }
                        });
                })
                .catch(error => {
                    console.error('Error checking existing student_subjects:', error);
                    const registrationResult = document.getElementById('registration-result');
                    if (registrationResult) {
                        registrationResult.textContent = '수강 여부 확인 중 오류가 발생했습니다.';
                    }
                });
        });
    } else {
        console.error('register-button 요소를 찾을 수 없습니다.');
    }
});
