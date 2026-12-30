// Fujifilm X-T5 (X-Processor 5, AArch64) Dual Hook Trampoline
// Pinned at 0x00c90000:
//   +0x00 (0x00c90000): _xt5_pose_entry       (Hooks BL osd_convert_submit)
//   +0x14 (0x00c90014): _xt5_pose_tick_entry  (Hooks BL 0x01407b20 at 0x01408300 in key-scanner task)

    .section __TEXT,__text,regular,pure_instructions
    .align 2
    .globl _xt5_pose_entry
_xt5_pose_entry:
    stp     x29, x30, [sp, #-16]!
    mov     x29, sp
    bl      _xt5_pose_on_osd_submit
    ldp     x29, x30, [sp], #16
    ret

    .globl _xt5_pose_tick_entry
_xt5_pose_tick_entry:
    stp     x29, x30, [sp, #-16]!
    mov     x29, sp
    bl      _xt5_pose_on_key_tick
    ldp     x29, x30, [sp], #16
    ret
