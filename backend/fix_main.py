with open('main.py', 'r') as f:
    content = f.read()

# Remove the duplicate function definition between line 619-632
old = '''    record = check_out(
        labor_id=req.labor_id,
        check_out_time=check_out_time,
    )
    return AttendanceResponse(**record.to_dict())


@app.post(
    "/api/v1/attendance/{attendance_id}/attest",
    response_model=AttendanceResponse,
)
def attest_attendance_endpoint(attendance_id: str, req: AttestRequest):
    """Attest (approve/reject) attendance with supervisor OTP/PIN."""
'''

new = '''    record = check_out(
        labor_id=req.labor_id,
        check_out_time=check_out_time,
    )
    return AttendanceResponse(**record.to_dict())


@app.post(
    "/api/v1/attendance/{attendance_id}/attest",
    response_model=AttendanceResponse,
)
def attest_attendance_endpoint(attendance_id: str, req: AttestRequest):
    """Attest (approve/reject) attendance with supervisor OTP/PIN."""'''

content = content.replace(old, new)

with open('main.py', 'w') as f:
    f.write(content)

print('Done')